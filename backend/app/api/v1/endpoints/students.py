import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.student import Student
from app.models.user import User
from app.schemas.student import StudentCreate, StudentRead, StudentUpdateContact
from app.services.audit_service import AuditService

router = APIRouter()

@router.get("", response_model=List[StudentRead], include_in_schema=False)
@router.get("/", response_model=List[StudentRead])
async def list_students(
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    List all students. Allowed for Registrar and Administrator.
    """
    stmt = select(Student).order_by(Student.student_code.asc())
    result = await db.execute(stmt)
    return result.scalars().all()


@router.post("", response_model=StudentRead, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=StudentRead, status_code=status.HTTP_201_CREATED)
async def create_student(
    payload: StudentCreate,
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new student profile linked to an existing user account.
    """
    # Check if student_code already exists
    stmt_code = select(Student).where(Student.student_code == payload.student_code)
    code_res = await db.execute(stmt_code)
    if code_res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Student code '{payload.student_code}' already exists.",
        )

    # Check if user already has a student profile
    stmt_user = select(Student).where(Student.user_id == payload.user_id)
    user_res = await db.execute(stmt_user)
    if user_res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A student profile is already linked to this user ID.",
        )

    student = Student(
        user_id=payload.user_id,
        student_code=payload.student_code,
        full_name=payload.full_name,
        phone=payload.phone,
        address=payload.address,
    )
    db.add(student)
    await db.commit()
    await db.refresh(student)

    await AuditService.log_event(
        db=db,
        event_type="STUDENT_CREATED",
        target_resource=f"students:{student.id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"student_code": student.student_code, "full_name": student.full_name}
    )

    return student


@router.get("/me/profile", response_model=StudentRead)
async def get_my_profile(
    current_user: User = Depends(require_roles("student")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Student).where(Student.user_id == current_user.id)
    result = await db.execute(stmt)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found.")
    return student


@router.put("/me/contact", response_model=StudentRead)
async def update_my_contact(
    payload: StudentUpdateContact,
    current_user: User = Depends(require_roles("student")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Student).where(Student.user_id == current_user.id)
    result = await db.execute(stmt)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found.")

    if payload.phone is not None:
        student.phone = payload.phone
    if payload.address is not None:
        student.address = payload.address

    await db.commit()
    await db.refresh(student)
    return student


@router.get("/{student_id}", response_model=StudentRead)
async def get_student_by_id(
    student_id: uuid.UUID,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Student).where(Student.id == student_id)
    result = await db.execute(stmt)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")

    user_roles = [r.name for r in current_user.roles]

    # T07: If caller is a student, they can ONLY view their own record
    if "student" in user_roles and "registrar" not in user_roles and "lecturer" not in user_roles:
        if student.user_id != current_user.id:
            await AuditService.log_event(
                db=db,
                event_type="UNAUTHORIZED_ACCESS_REJECTED",
                target_resource=f"students:{student_id}",
                result="REJECTED",
                acting_user_id=current_user.id,
                acting_username=current_user.username,
                details={"reason": "Student attempted to access another student's record"}
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied: Students may only access their own records.",
            )

    # Security Auditor can read academic config/logs, but not arbitrary student records
    if "auditor" in user_roles and not any(r in user_roles for r in ["registrar", "lecturer"]):
        await AuditService.log_event(
            db=db,
            event_type="UNAUTHORIZED_ACCESS_REJECTED",
            target_resource=f"students:{student_id}",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Auditor unauthorized to view individual student academic records"}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Auditors cannot view individual student records.",
        )

    # System Administrator cannot access student records unless separately authorized
    if "admin" in user_roles and not any(r in user_roles for r in ["registrar", "lecturer"]):
        await AuditService.log_event(
            db=db,
            event_type="UNAUTHORIZED_ACCESS_REJECTED",
            target_resource=f"students:{student_id}",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Administrator unauthorized to view student record"}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Administrator cannot view academic student records without appropriate role.",
        )

    return student


@router.put("/{student_id}", response_model=StudentRead)
async def update_student_record(
    student_id: uuid.UUID,
    payload: StudentUpdateContact,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_roles = [r.name for r in current_user.roles]

    # T15: Auditor modifies a student record -> REJECTED
    if "auditor" in user_roles and "registrar" not in user_roles:
        await AuditService.log_event(
            db=db,
            event_type="PRIVILEGED_ACTION_REJECTED",
            target_resource=f"students:{student_id}",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Auditor attempted to modify student record"}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Auditors are strictly read-only and cannot modify student records.",
        )

    # Only Registrar or the student themselves (contact info only) can modify
    is_registrar = "registrar" in user_roles

    stmt = select(Student).where(Student.id == student_id)
    result = await db.execute(stmt)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")

    if not is_registrar and student.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized to update this student record.",
        )

    if payload.phone is not None:
        student.phone = payload.phone
    if payload.address is not None:
        student.address = payload.address

    await db.commit()
    await db.refresh(student)
    return student
