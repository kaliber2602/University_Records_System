import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.grade import Grade
from app.models.student import Student
from app.models.user import User
from app.schemas.enrollment import EnrollmentCreate, EnrollmentRead
from app.services.audit_service import AuditService

router = APIRouter()

def _to_enrollment_read(e: Enrollment) -> EnrollmentRead:
    return EnrollmentRead(
        id=e.id,
        student_id=e.student_id,
        course_id=e.course_id,
        semester=e.semester,
        status=e.status,
        student_code=e.student.student_code if e.student else None,
        student_name=e.student.full_name if e.student else None,
        course_code=e.course.course_code if e.course else None,
        course_name=e.course.course_name if e.course else None,
        credits=e.course.credits if e.course else None,
    )

@router.post("", response_model=EnrollmentRead, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=EnrollmentRead, status_code=status.HTTP_201_CREATED)
async def create_enrollment(
    payload: EnrollmentCreate,
    current_user: User = Depends(require_roles("registrar")),
    db: AsyncSession = Depends(get_db)
):
    """T12: Registrar creates enrollment -> Allowed."""
    # Check student exists
    stmt_student = select(Student).where(Student.id == payload.student_id)
    student = (await db.execute(stmt_student)).scalar_one_or_none()
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")

    # Check course exists
    stmt_course = select(Course).where(Course.id == payload.course_id)
    course = (await db.execute(stmt_course)).scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    # Check duplicate enrollment
    stmt_dup = select(Enrollment).where(
        Enrollment.student_id == payload.student_id,
        Enrollment.course_id == payload.course_id,
        Enrollment.semester == payload.semester
    )
    dup = (await db.execute(stmt_dup)).scalar_one_or_none()
    if dup:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Student is already enrolled in '{course.course_name}' for semester '{payload.semester}'.",
        )

    enrollment = Enrollment(
        student_id=payload.student_id,
        course_id=payload.course_id,
        semester=payload.semester,
        status="ENROLLED"
    )
    db.add(enrollment)
    await db.flush()

    # Automatically create empty grade slot
    grade = Grade(
        enrollment_id=enrollment.id,
        midterm_score=None,
        final_score=None,
        total_score=None
    )
    db.add(grade)
    await db.commit()
    await db.refresh(enrollment)

    # Re-fetch with loaded relations
    stmt_loaded = (
        select(Enrollment)
        .options(selectinload(Enrollment.student), selectinload(Enrollment.course))
        .where(Enrollment.id == enrollment.id)
    )
    loaded_en = (await db.execute(stmt_loaded)).scalar_one()

    await AuditService.log_event(
        db=db,
        event_type="ENROLLMENT_CREATED",
        target_resource=f"enrollments:{enrollment.id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={
            "student_code": student.student_code,
            "student_name": student.full_name,
            "course_code": course.course_code,
            "course_name": course.course_name,
            "semester": payload.semester
        }
    )

    await AuditService.log_event(
        db=db,
        event_type="GRADE_CREATED",
        target_resource=f"grades:{grade.id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={
            "enrollment_id": str(enrollment.id),
            "student_code": student.student_code,
            "course_code": course.course_code,
            "semester": payload.semester
        }
    )

    return _to_enrollment_read(loaded_en)


@router.get("/my-enrollments", response_model=List[EnrollmentRead])
async def get_my_enrollments(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Student views their personal course enrollments."""
    user_roles = [r.name for r in current_user.roles]
    if "student" not in user_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can view their enrollments via this endpoint.",
        )
    stmt_student = select(Student).where(Student.user_id == current_user.id)
    student = (await db.execute(stmt_student)).scalar_one_or_none()
    if not student:
        return []

    stmt = (
        select(Enrollment)
        .options(
            selectinload(Enrollment.student),
            selectinload(Enrollment.course)
        )
        .where(Enrollment.student_id == student.id)
        .order_by(Enrollment.created_at.desc())
    )
    res = await db.execute(stmt)
    records = res.scalars().all()
    return [_to_enrollment_read(r) for r in records]


@router.get("", response_model=List[EnrollmentRead], include_in_schema=False)
@router.get("/", response_model=List[EnrollmentRead])
async def list_enrollments(
    current_user: User = Depends(require_roles("registrar")),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Enrollment)
        .options(
            selectinload(Enrollment.student),
            selectinload(Enrollment.course)
        )
        .order_by(Enrollment.created_at.desc())
    )
    res = await db.execute(stmt)
    records = res.scalars().all()
    return [_to_enrollment_read(r) for r in records]


@router.delete("/{enrollment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_enrollment(
    enrollment_id: uuid.UUID,
    current_user: User = Depends(require_roles("registrar")),
    db: AsyncSession = Depends(get_db)
):
    """
    Cancel/drop a course enrollment (Registrar only).
    """
    stmt = select(Enrollment).where(Enrollment.id == enrollment_id)
    enrollment = (await db.execute(stmt)).scalar_one_or_none()
    if not enrollment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Enrollment record not found.")

    await db.delete(enrollment)
    await db.commit()

    await AuditService.log_event(
        db=db,
        event_type="ENROLLMENT_CANCELLED",
        target_resource=f"enrollments:{enrollment_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"cancelled_enrollment_id": str(enrollment_id)}
    )
    return None
