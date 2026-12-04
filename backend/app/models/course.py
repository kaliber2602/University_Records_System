import uuid
from typing import List, TYPE_CHECKING
from sqlalchemy import CheckConstraint, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.models.base import Base, TimestampMixin
from app.models.user import course_lecturers

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.enrollment import Enrollment

class Course(Base, TimestampMixin):
    __tablename__ = "courses"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    course_code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    course_name: Mapped[str] = mapped_column(String(150), nullable=False)
    credits: Mapped[int] = mapped_column(Integer, nullable=False)

    __table_args__ = (
        CheckConstraint("credits > 0", name="chk_course_credits_positive"),
    )

    # Relationships
    lecturers: Mapped[List["User"]] = relationship(
        "User",
        secondary=course_lecturers,
        back_populates="assigned_courses"
    )

    enrollments: Mapped[List["Enrollment"]] = relationship(
        "Enrollment",
        back_populates="course",
        cascade="all, delete-orphan"
    )
