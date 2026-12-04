from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.redis import blacklist_token, revoke_user_tokens
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models.user import User
from app.schemas.token import LoginRequest, Token
from app.schemas.user import UserChangePasswordRequest, UserRead
from app.services.audit_service import AuditService

router = APIRouter()

@router.post("/login", response_model=Token)
async def login(
    request: Request,
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    client_ip = request.client.host if request.client else "unknown"

    # Query user case-insensitively via parameterized query
    stmt = (
        select(User)
        .options(selectinload(User.roles))
        .where(User.username == payload.username)
    )
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    # Generic error message to prevent username enumeration (T02)
    generic_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid username or password",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if not user:
        await AuditService.log_event(
            db=db,
            event_type="LOGIN_FAILED",
            target_resource=f"auth:login:{payload.username}",
            result="FAILED",
            acting_username=payload.username,
            details={"reason": "User not found", "client_ip": client_ip}
        )
        raise generic_error

    if not verify_password(payload.password, user.password_hash):
        await AuditService.log_event(
            db=db,
            event_type="LOGIN_FAILED",
            target_resource=f"auth:login:{payload.username}",
            result="FAILED",
            acting_user_id=user.id,
            acting_username=user.username,
            details={"reason": "Invalid password", "client_ip": client_ip}
        )
        raise generic_error

    # T03: Disabled account must be rejected
    if not user.is_active:
        await AuditService.log_event(
            db=db,
            event_type="LOGIN_FAILED",
            target_resource=f"auth:login:{payload.username}",
            result="REJECTED",
            acting_user_id=user.id,
            acting_username=user.username,
            details={"reason": "Disabled account attempted login", "client_ip": client_ip}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled",
        )

    # T01: Login succeeds
    role_names = [role.name for role in user.roles]
    token = create_access_token(subject=user.id, roles=role_names)

    await AuditService.log_event(
        db=db,
        event_type="LOGIN_SUCCESS",
        target_resource=f"users:{user.id}",
        result="SUCCESS",
        acting_user_id=user.id,
        acting_username=user.username,
        details={"client_ip": client_ip, "roles": role_names}
    )

    return Token(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        username=user.username,
        roles=role_names
    )


@router.post("/logout")
async def logout(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    token_jti = getattr(request.state, "token_jti", None)
    if token_jti:
        await blacklist_token(token_jti)

    await AuditService.log_event(
        db=db,
        event_type="LOGOUT",
        target_resource=f"users:{current_user.id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"client_ip": request.client.host if request.client else "unknown"}
    )
    return {"message": "Successfully logged out."}


@router.get("/me", response_model=UserRead)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/change-password")
async def change_password(
    payload: UserChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Self-service password change for authenticated users.
    Verifies current password, updates password hash, revokes prior sessions, and audit logs.
    """
    if not verify_password(payload.current_password, current_user.password_hash):
        await AuditService.log_event(
            db=db,
            event_type="PASSWORD_CHANGE_FAILED",
            target_resource=f"users:{current_user.id}",
            result="FAILED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Incorrect current password"}
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )

    current_user.password_hash = get_password_hash(payload.new_password)
    await db.commit()
    await db.refresh(current_user)

    await revoke_user_tokens(str(current_user.id))

    await AuditService.log_event(
        db=db,
        event_type="PASSWORD_CHANGED",
        target_resource=f"users:{current_user.id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"status": "Password changed successfully"}
    )
    return {"message": "Password changed successfully. Prior sessions revoked."}
