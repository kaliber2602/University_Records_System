import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional, TYPE_CHECKING
from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.models.base import Base

if TYPE_CHECKING:
    from app.models.enrollment import Enrollment
    from app.models.user import User

class Grade(Base):
    __tablename__ = "grades"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    enrollment_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("enrollments.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True
    )
    midterm_score: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(4, 2),
        nullable=True
    )
    final_score: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(4, 2),
        nullable=True
    )
    total_score: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(4, 2),
        nullable=True
    )
    updated_by: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    __table_args__ = (
        CheckConstraint("midterm_score IS NULL OR (midterm_score >= 0.0 AND midterm_score <= 10.0)", name="chk_midterm_range"),
        CheckConstraint("final_score IS NULL OR (final_score >= 0.0 AND final_score <= 10.0)", name="chk_final_range"),
        CheckConstraint("total_score IS NULL OR (total_score >= 0.0 AND total_score <= 10.0)", name="chk_total_range"),
    )

    # Relationships
    enrollment: Mapped["Enrollment"] = relationship("Enrollment", back_populates="grade")
    modifier: Mapped[Optional["User"]] = relationship("User", foreign_keys=[updated_by])
