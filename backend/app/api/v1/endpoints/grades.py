import uuid
from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.grade import Grade
from app.models.student import Student
from app.models.user import User, course_lecturers
from app.schemas.grade import GradeRead, GradeUpdate
from app.services.audit_service import AuditService

router = APIRouter()

def compute_academic_evaluation(
    midterm: Optional[Decimal],
    final: Optional[Decimal],
    total: Optional[Decimal]
) -> tuple[Optional[str], Optional[str], Optional[Decimal]]:
    """
    Academic Grade & Standing Evaluation Constraints (Thang điểm chữ tín chỉ):
    - Pending/Unassigned: If total is None, return (None, 'Pending', None).
    - Elimination/Disqualification (Điểm liệt): If final < 1.0 -> 'F' (0.0).
    - Thresholds:
        >= 9.0: A+ (4.0, Xuất sắc)
        >= 8.5: A  (3.7, Giỏi)
        >= 8.0: B+ (3.5, Khá giỏi)
        >= 7.0: B  (3.0, Khá)
        >= 6.5: C+ (2.5, Trung bình khá)
        >= 5.5: C  (2.0, Trung bình)
        >= 5.0: D+ (1.5, Trung bình yếu)
        >= 4.0: D  (1.0, Đạt)
        < 4.0:  F  (0.0, Không đạt)
    """
    if total is None:
        return None, "Pending", None

    tot = float(total)
    fin = float(final) if final is not None else None

    # Constraint: Điểm liệt (< 1.0)
    if fin is not None and fin < 1.0:
        return "F", "Không đạt (Điểm liệt)", Decimal("0.0")

    if tot >= 9.0:
        return "A+", "Xuất sắc", Decimal("4.0")
    if tot >= 8.5:
        return "A", "Giỏi", Decimal("3.7")
    if tot >= 8.0:
        return "B+", "Khá giỏi", Decimal("3.5")
    if tot >= 7.0:
        return "B", "Khá", Decimal("3.0")
    if tot >= 6.5:
        return "C+", "Trung bình khá", Decimal("2.5")
    if tot >= 5.5:
        return "C", "Trung bình", Decimal("2.0")
    if tot >= 5.0:
        return "D+", "Trung bình yếu", Decimal("1.5")
    if tot >= 4.0:
        return "D", "Đạt", Decimal("1.0")
    return "F", "Không đạt", Decimal("0.0")

def _to_grade_read(g: Grade) -> GradeRead:
    en = g.enrollment
    course = en.course if en else None
    student = en.student if en else None
    modifier = g.__dict__.get("modifier")
    letter, evaluation, gpa4 = compute_academic_evaluation(g.midterm_score, g.final_score, g.total_score)
    db_letter = g.__dict__.get("letter_grade")
    return GradeRead(
        id=g.id,
        enrollment_id=g.enrollment_id,
        midterm_score=g.midterm_score,
        final_score=g.final_score,
        total_score=g.total_score,
        letter_grade=db_letter or letter,
        evaluation=evaluation,
        gpa_scale_4=gpa4,
        updated_at=g.updated_at,
        course_code=course.course_code if course else None,
        course_name=course.course_name if course else None,
        credits=course.credits if course else None,
        semester=en.semester if en else None,
        student_code=student.student_code if student else None,
        student_name=student.full_name if student else None,
        updated_by_id=g.updated_by,
        updated_by_name=modifier.username if modifier else None,
    )

@router.get("/my-grades", response_model=List[GradeRead])
async def get_my_grades(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """T06: Student views own grades."""
    user_roles = [r.name for r in current_user.roles]
    if "student" not in user_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can view their personal grade list via this endpoint.",
        )

    stmt_student = select(Student).where(Student.user_id == current_user.id)
    student = (await db.execute(stmt_student)).scalar_one_or_none()
    if not student:
        return []

    stmt_grades = (
        select(Grade)
        .join(Enrollment, Enrollment.id == Grade.enrollment_id)
        .options(
            selectinload(Grade.enrollment).selectinload(Enrollment.course),
            selectinload(Grade.enrollment).selectinload(Enrollment.student),
            selectinload(Grade.modifier),
        )
        .where(Enrollment.student_id == student.id)
    )
    result = await db.execute(stmt_grades)
    grades = result.scalars().all()
    return [_to_grade_read(g) for g in grades]


@router.get("", response_model=List[GradeRead], include_in_schema=False)
@router.get("/", response_model=List[GradeRead])
async def list_grades(
    course_id: Optional[uuid.UUID] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List grades:
    - Registrar: Allowed to view all grades (optional filter by course_id)
    - Administrator: Rejected (T17) unless separately authorized
    - Auditor: Rejected (Auditor cannot view academic data)
    - Lecturer: Allowed for assigned courses only (optional filter by course_id)
    - Student: Rejected (must use /my-grades)
    """
    user_roles = [r.name for r in current_user.roles]

    # T17: Admin without another authorized role is rejected
    if "admin" in user_roles and not any(r in user_roles for r in ["registrar", "lecturer"]):
        await AuditService.log_event(
            db=db,
            event_type="UNAUTHORIZED_ACCESS_REJECTED",
            target_resource="grades",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Administrator unauthorized to view grade roster"}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrators cannot view grades unless separately authorized.",
        )

    if "auditor" in user_roles and not any(r in user_roles for r in ["registrar", "lecturer"]):
        await AuditService.log_event(
            db=db,
            event_type="UNAUTHORIZED_ACCESS_REJECTED",
            target_resource="grades",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Security auditor unauthorized to view academic grades"}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Security auditors cannot view academic grades.",
        )

    if "student" in user_roles and not any(r in user_roles for r in ["registrar", "lecturer"]):
        await AuditService.log_event(
            db=db,
            event_type="UNAUTHORIZED_ACCESS_REJECTED",
            target_resource="grades",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Student unauthorized to view global grade roster"}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Students may only view their own grades via /my-grades.",
        )

    load_opts = [
        selectinload(Grade.enrollment).selectinload(Enrollment.course),
        selectinload(Grade.enrollment).selectinload(Enrollment.student),
        selectinload(Grade.modifier),
    ]

    if "registrar" in user_roles:
        stmt = select(Grade).options(*load_opts)
        if course_id:
            stmt = stmt.join(Enrollment, Enrollment.id == Grade.enrollment_id).where(Enrollment.course_id == course_id)
        res = await db.execute(stmt)
        return [_to_grade_read(g) for g in res.scalars().all()]

    if "lecturer" in user_roles:
        stmt = (
            select(Grade)
            .join(Enrollment, Enrollment.id == Grade.enrollment_id)
            .join(course_lecturers, course_lecturers.c.course_id == Enrollment.course_id)
            .where(course_lecturers.c.lecturer_id == current_user.id)
            .options(*load_opts)
        )
        if course_id:
            stmt = stmt.where(Enrollment.course_id == course_id)
        res = await db.execute(stmt)
        return [_to_grade_read(g) for g in res.scalars().all()]

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized to view grades.")


@router.put("/{grade_id}", response_model=GradeRead)
async def update_grade(
    grade_id: uuid.UUID,
    payload: GradeUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Modify grade:
    - Lecturer: Allowed ONLY for assigned courses (T10). If unassigned -> Rejected & Logged (T11).
    - Student: Rejected (T08).
    - Registrar: Rejected (T13).
    - Administrator: Rejected (T17).
    - Auditor: Rejected.
    """
    user_roles = [r.name for r in current_user.roles]

    stmt = (
        select(Grade, Enrollment.course_id)
        .join(Enrollment, Enrollment.id == Grade.enrollment_id)
        .where(Grade.id == grade_id)
    )
    res = await db.execute(stmt)
    row = res.first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Grade record not found.")

    grade, course_id = row

    if "lecturer" not in user_roles:
        await AuditService.log_event(
            db=db,
            event_type="GRADE_MODIFICATION_REJECTED",
            target_resource=f"grades:{grade_id}",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "User is not a lecturer", "roles": user_roles}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized: Only assigned lecturers may modify grades.",
        )

    stmt_assign = select(course_lecturers).where(
        course_lecturers.c.course_id == course_id,
        course_lecturers.c.lecturer_id == current_user.id
    )
    assign_res = await db.execute(stmt_assign)
    if not assign_res.first():
        await AuditService.log_event(
            db=db,
            event_type="GRADE_MODIFICATION_REJECTED",
            target_resource=f"grades:{grade_id}",
            result="REJECTED",
            acting_user_id=current_user.id,
            acting_username=current_user.username,
            details={"reason": "Lecturer not assigned to this course", "course_id": str(course_id)}
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You are not assigned to instruct this course.",
        )

    old_scores = {
        "midterm": float(grade.midterm_score) if grade.midterm_score is not None else None,
        "final": float(grade.final_score) if grade.final_score is not None else None,
        "total": float(grade.total_score) if grade.total_score is not None else None,
    }

    if payload.midterm_score is not None:
        grade.midterm_score = payload.midterm_score
    if payload.final_score is not None:
        grade.final_score = payload.final_score
    if payload.total_score is not None:
        grade.total_score = payload.total_score
    elif grade.midterm_score is not None and grade.final_score is not None:
        from decimal import Decimal
        m = Decimal(str(grade.midterm_score))
        f = Decimal(str(grade.final_score))
        grade.total_score = round((m * Decimal("0.4")) + (f * Decimal("0.6")), 2)

    grade.updated_by = current_user.id
    await db.commit()
    await db.refresh(grade)

    new_scores = {
        "midterm": float(grade.midterm_score) if grade.midterm_score is not None else None,
        "final": float(grade.final_score) if grade.final_score is not None else None,
        "total": float(grade.total_score) if grade.total_score is not None else None,
    }

    await AuditService.log_event(
        db=db,
        event_type="GRADE_MODIFIED",
        target_resource=f"grades:{grade_id}",
        result="SUCCESS",
        acting_user_id=current_user.id,
        acting_username=current_user.username,
        details={"course_id": str(course_id), "old": old_scores, "new": new_scores}
    )

    # Re-query with loaded relations
    stmt_full = (
        select(Grade)
        .options(
            selectinload(Grade.enrollment).selectinload(Enrollment.course),
            selectinload(Grade.enrollment).selectinload(Enrollment.student),
            selectinload(Grade.modifier),
        )
        .where(Grade.id == grade.id)
    )
    loaded_grade = (await db.execute(stmt_full)).scalar_one()
    return _to_grade_read(loaded_grade)
