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
from app.models.student import Student
from app.models.user import User, course_lecturers
from app.schemas.course import (
    CourseAssignLecturer,
    CourseCreate,
    CourseRead,
    CourseUpdate,
    SemesterItem,
    SemestersResponse,
)
from app.schemas.student import StudentRead
from app.schemas.user import UserRead
from app.services.audit_service import AuditService

router = APIRouter()

@router.get("/semesters", response_model=SemestersResponse)
async def get_semesters():
    """
    Get standardized academic terms and the current active semester.
    Prevents hardcoding and arbitrary text typos on the frontend.
    """
    available = [
        SemesterItem(code="2026-2027-HK1", academic_year="2026-2027", term="Semester 1", is_current=True),
        SemesterItem(code="2026-2027-HK2", academic_year="2026-2027", term="Semester 2", is_current=False),
        SemesterItem(code="2026-2027-HK3", academic_year="2026-2027", term="Summer Term", is_current=False),
        SemesterItem(code="2025-2026-HK1", academic_year="2025-2026", term="Semester 1", is_current=False),
        SemesterItem(code="2025-2026-HK2", academic_year="2025-2026", term="Semester 2", is_current=False),
    ]
    return SemestersResponse(
        current_semester="2026-2027-HK1",
        academic_year="AY 2026 - 2027",
        semester_name="Semester 1",
        available_semesters=available
    )


@router.get("/lecturers", response_model=List[UserRead])
async def list_available_lecturers(
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    List all active users possessing the 'lecturer' role.
    Allowed for Registrar and Administrator to facilitate course instructor assignments.
    """
    from app.models.role import Role
    stmt = (
        select(User)
        .join(User.roles)
        .where(Role.name == "lecturer", User.is_active == True)
        .options(selectinload(User.roles))
        .order_by(User.username.asc())
    )
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("", response_model=List[CourseRead], include_in_schema=False)
@router.get("/", response_model=List[CourseRead])
async def list_courses(
    assigned_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Course).options(selectinload(Course.lecturers)).order_by(Course.course_code.asc())
    if assigned_only:
        stmt = (
            select(Course)
            .join(course_lecturers, course_lecturers.c.course_id == Course.id)
            .where(course_lecturers.c.lecturer_id == current_user.id)
            .options(selectinload(Course.lecturers))
            .order_by(Course.course_code.asc())
        )
    result = await db.execute(stmt)
    courses = result.scalars().all()
    return courses


@router.post("", response_model=CourseRead, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=CourseRead, status_code=status.HTTP_201_CREATED)
async def create_course(
    payload: CourseCreate,
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new course. Allowed for Registrar and Administrator.
    """
    stmt_check = select(Course).where(Course.course_code == payload.course_code)
    existing = (await db.execute(stmt_check)).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Course with code '{payload.course_code}' already exists.",
        )

    course = Course(
        course_code=payload.course_code,
        course_name=payload.course_name,
        credits=payload.credits,
    )
    db.add(course)
    await db.commit()
    await db.refresh(course)

    await AuditService.log_event(
        db=db,
        event_type="COURSE_CREATED",
        target_resource=f"courses:{course.id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"course_code": course.course_code, "course_name": course.course_name, "credits": course.credits}
    )

    stmt_loaded = select(Course).options(selectinload(Course.lecturers)).where(Course.id == course.id)
    return (await db.execute(stmt_loaded)).scalar_one()


@router.put("/{course_id}", response_model=CourseRead)
async def update_course(
    course_id: uuid.UUID,
    payload: CourseUpdate,
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Update course details.
    """
    stmt = select(Course).options(selectinload(Course.lecturers)).where(Course.id == course_id)
    course = (await db.execute(stmt)).scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    if payload.course_name is not None:
        course.course_name = payload.course_name
    if payload.credits is not None:
        course.credits = payload.credits

    await db.commit()
    await db.refresh(course)

    await AuditService.log_event(
        db=db,
        event_type="COURSE_UPDATED",
        target_resource=f"courses:{course_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"course_name": course.course_name, "credits": course.credits}
    )
    return course


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(
    course_id: uuid.UUID,
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete course if no active student enrollments exist.
    """
    stmt = select(Course).where(Course.id == course_id)
    course = (await db.execute(stmt)).scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    stmt_enroll = select(Enrollment).where(Enrollment.course_id == course_id)
    has_enrollments = (await db.execute(stmt_enroll)).first()
    if has_enrollments:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete course with active student enrollments. Drop all enrollments first.",
        )

    await db.delete(course)
    await db.commit()

    await AuditService.log_event(
        db=db,
        event_type="COURSE_DELETED",
        target_resource=f"courses:{course_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"deleted_course_id": str(course_id)}
    )
    return None


@router.post("/{course_id}/lecturers", response_model=CourseRead)
async def assign_lecturer_to_course(
    course_id: uuid.UUID,
    payload: CourseAssignLecturer,
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Assign a lecturer to instruct a course.
    """
    stmt_course = select(Course).options(selectinload(Course.lecturers)).where(Course.id == course_id)
    course = (await db.execute(stmt_course)).scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    stmt_lec = select(User).options(selectinload(User.roles)).where(User.id == payload.lecturer_id)
    lecturer = (await db.execute(stmt_lec)).scalar_one_or_none()
    if not lecturer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lecturer not found.")

    if not any(r.name == "lecturer" for r in lecturer.roles):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Assigned user must possess the 'lecturer' role.",
        )

    if lecturer not in course.lecturers:
        course.lecturers.append(lecturer)
        await db.commit()
        await db.refresh(course)

    await AuditService.log_event(
        db=db,
        event_type="LECTURER_ASSIGNED_TO_COURSE",
        target_resource=f"courses:{course_id}:lecturers:{payload.lecturer_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"course_id": str(course_id), "lecturer_id": str(payload.lecturer_id)}
    )
    return course


@router.delete("/{course_id}/lecturers/{lecturer_id}", response_model=CourseRead)
async def unassign_lecturer_from_course(
    course_id: uuid.UUID,
    lecturer_id: uuid.UUID,
    current_user: User = Depends(require_roles("registrar", "admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Remove a lecturer from instructing a course.
    """
    stmt_course = select(Course).options(selectinload(Course.lecturers)).where(Course.id == course_id)
    course = (await db.execute(stmt_course)).scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    target_lecturer = next((l for l in course.lecturers if l.id == lecturer_id), None)
    if not target_lecturer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lecturer is not assigned to this course.")

    course.lecturers.remove(target_lecturer)
    await db.commit()
    await db.refresh(course)

    await AuditService.log_event(
        db=db,
        event_type="LECTURER_UNASSIGNED_FROM_COURSE",
        target_resource=f"courses:{course_id}:lecturers:{lecturer_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"course_id": str(course_id), "lecturer_id": str(lecturer_id)}
    )
    return course


@router.get("/{course_id}/roster", response_model=List[StudentRead])
async def get_course_roster(
    course_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_roles = [r.name for r in current_user.roles]

    # Check course exists
    stmt_course = select(Course).where(Course.id == course_id)
    course_res = await db.execute(stmt_course)
    course = course_res.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    # Authorization logic:
    # 1. Registrar is allowed to view any course roster
    # 2. Lecturer is allowed ONLY if assigned to this course (T09)
    if "registrar" in user_roles or "admin" in user_roles:
        pass
    elif "lecturer" in user_roles:
        stmt_assign = select(course_lecturers).where(
            course_lecturers.c.course_id == course_id,
            course_lecturers.c.lecturer_id == current_user.id
        )
        assign_res = await db.execute(stmt_assign)
        if not assign_res.first():
            await AuditService.log_event(
                db=db,
                event_type="UNAUTHORIZED_ACCESS_REJECTED",
                target_resource=f"courses:{course_id}:roster",
                result="REJECTED",
                acting_user_id=current_user.id,
                acting_username=current_user.username,
                details={"reason": "Lecturer attempted to view roster for unassigned course", "course_id": str(course_id)}
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied: You are not assigned to instruct this course.",
            )
    else:
        await AuditService.log_event(
            db=db,
            event_type="UNAUTHORIZED_ACCESS_REJECTED",
            target_resource=f"courses:{course_id}:roster",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Role unauthorized to view course roster", "course_id": str(course_id)}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Role unauthorized to view course roster.",
        )

    # Fetch enrolled students
    stmt_roster = (
        select(Student)
        .join(Enrollment, Enrollment.student_id == Student.id)
        .where(Enrollment.course_id == course_id)
        .order_by(Student.student_code.asc())
    )
    result = await db.execute(stmt_roster)
    students = result.scalars().all()
    return students
