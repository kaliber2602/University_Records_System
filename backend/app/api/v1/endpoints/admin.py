import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.core.redis import revoke_user_tokens
from app.core.security import get_password_hash
from app.models.role import Role, user_roles
from app.models.student import Student
from app.models.user import User
from app.schemas.user import (
    UserCreate,
    UserRead,
    UserResetPasswordRequest,
    UserRoleAssign,
    UserStatusUpdate,
)
from app.services.audit_service import AuditService

router = APIRouter()

@router.get("/users", response_model=List[UserRead])
async def list_users(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User).options(selectinload(User.roles)).order_by(User.created_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()


@router.post("/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def create_user(
    payload: UserCreate,
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Administrator provisions a new user account with assigned roles.
    If 'student' role is assigned, creates the linked Student profile in the same atomic transaction (DEC-01).
    Audit logs USER_CREATED (and STUDENT_CREATED if applicable).
    """
    # 1. Check username existence
    stmt_user = select(User).where(User.username == payload.username)
    if (await db.execute(stmt_user)).scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Username '{payload.username}' is already taken.",
        )

    # 2. Check email existence
    stmt_email = select(User).where(User.email == payload.email)
    if (await db.execute(stmt_email)).scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Email '{payload.email}' is already registered.",
        )

    # 3. Resolve requested roles
    requested_roles = payload.roles or ["student"]
    stmt_roles = select(Role).where(Role.name.in_(requested_roles))
    roles_res = await db.execute(stmt_roles)
    matched_roles = list(roles_res.scalars().all())
    matched_names = {r.name for r in matched_roles}
    for r_name in requested_roles:
        if r_name not in matched_names:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Role '{r_name}' does not exist in the system.",
            )

    # 4. If student role is present, prepare student profile
    student_profile = None
    if "student" in requested_roles:
        st_code = payload.student_code or f"SV{uuid.uuid4().hex[:8].upper()}"
        stmt_st = select(Student).where(Student.student_code == st_code)
        if (await db.execute(stmt_st)).scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Student code '{st_code}' already exists.",
            )
        st_fullname = payload.full_name or payload.username
        student_profile = Student(
            student_code=st_code,
            full_name=st_fullname,
            phone=payload.phone,
            address=payload.address,
        )

    # 5. Create user and associate roles + student in single atomic transaction
    new_user = User(
        username=payload.username,
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        is_active=True,
    )
    new_user.roles = matched_roles

    if student_profile:
        new_user.student_profile = student_profile

    db.add(new_user)
    await db.flush()
    new_user_id = new_user.id
    student_profile_id = student_profile.id if student_profile else None
    await db.commit()

    # 6. Audit log USER_CREATED
    await AuditService.log_event(
        db=db,
        event_type="USER_CREATED",
        target_resource=f"users:{new_user_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={
            "username": payload.username,
            "email": payload.email,
            "roles": requested_roles
        }
    )

    if student_profile and student_profile_id:
        await AuditService.log_event(
            db=db,
            event_type="STUDENT_CREATED",
            target_resource=f"students:{student_profile_id}",
            result="SUCCESS",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={
                "student_code": student_profile.student_code,
                "full_name": student_profile.full_name
            }
        )

    # Re-fetch with loaded roles
    stmt_loaded = select(User).options(selectinload(User.roles)).where(User.id == new_user_id)
    return (await db.execute(stmt_loaded)).scalar_one()


@router.post("/users/{user_id}/roles", response_model=UserRead)
async def assign_role_to_user(
    user_id: uuid.UUID,
    payload: UserRoleAssign,
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db)
):
    """T16: Administrator assigns a role -> Allowed and logged."""
    # Find user
    stmt_user = select(User).options(selectinload(User.roles)).where(User.id == user_id)
    user_res = await db.execute(stmt_user)
    target_user = user_res.scalar_one_or_none()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found.")

    # Find role
    stmt_role = select(Role).where(Role.name == payload.role_name)
    role_res = await db.execute(stmt_role)
    role = role_res.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Role '{payload.role_name}' does not exist.")

    # Check if user already has role
    if role not in target_user.roles:
        target_user.roles.append(role)
        await db.commit()
        await db.refresh(target_user)

    # Log role assignment
    await AuditService.log_event(
        db=db,
        event_type="ROLE_ASSIGNED",
        target_resource=f"users:{user_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"assigned_role": payload.role_name, "target_user": target_user.username}
    )

    return target_user


@router.put("/users/{user_id}/status", response_model=UserRead)
async def update_user_status(
    user_id: uuid.UUID,
    payload: UserStatusUpdate,
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db)
):
    stmt_user = select(User).options(selectinload(User.roles)).where(User.id == user_id)
    user_res = await db.execute(stmt_user)
    target_user = user_res.scalar_one_or_none()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found.")

    target_user.is_active = payload.is_active
    await db.commit()
    await db.refresh(target_user)

    event_type = "USER_ENABLED" if payload.is_active else "USER_DISABLED"
    await AuditService.log_event(
        db=db,
        event_type=event_type,
        target_resource=f"users:{user_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"status": payload.is_active, "target_user": target_user.username}
    )

    return target_user


@router.delete("/users/{user_id}/roles/{role_name}", response_model=UserRead)
async def revoke_role_from_user(
    user_id: uuid.UUID,
    role_name: str,
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db)
):
    """Administrator revokes a role from user -> Allowed and logged."""
    stmt_user = select(User).options(selectinload(User.roles)).where(User.id == user_id)
    user_res = await db.execute(stmt_user)
    target_user = user_res.scalar_one_or_none()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found.")

    stmt_role = select(Role).where(Role.name == role_name)
    role_res = await db.execute(stmt_role)
    role = role_res.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Role '{role_name}' does not exist.")

    if role in target_user.roles:
        target_user.roles.remove(role)
        await db.commit()
        await db.refresh(target_user)

    await AuditService.log_event(
        db=db,
        event_type="ROLE_REVOKED",
        target_resource=f"users:{user_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"revoked_role": role_name, "target_user": target_user.username}
    )

    return target_user


@router.post("/users/{user_id}/reset-password")
async def reset_user_password(
    user_id: uuid.UUID,
    payload: UserResetPasswordRequest,
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Administrator resets password for any user account.
    Hashes new password, revokes all existing sessions in Redis, and audit logs PASSWORD_RESET.
    """
    stmt_user = select(User).where(User.id == user_id)
    user_res = await db.execute(stmt_user)
    target_user = user_res.scalar_one_or_none()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found.")

    target_user.password_hash = get_password_hash(payload.new_password)
    await db.commit()
    await db.refresh(target_user)

    # Blacklist prior active sessions
    await revoke_user_tokens(str(target_user.id))

    await AuditService.log_event(
        db=db,
        event_type="PASSWORD_RESET",
        target_resource=f"users:{user_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"target_user": target_user.username}
    )

    return {"message": f"Password for user '{target_user.username}' reset successfully. Prior sessions revoked."}
