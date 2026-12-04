import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field

class GradeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    enrollment_id: uuid.UUID
    midterm_score: Optional[Decimal] = None
    final_score: Optional[Decimal] = None
    total_score: Optional[Decimal] = None
    letter_grade: Optional[str] = None
    evaluation: Optional[str] = None
    gpa_scale_4: Optional[Decimal] = None
    updated_at: datetime
    # Enriched fields
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    credits: Optional[int] = None
    semester: Optional[str] = None
    student_code: Optional[str] = None
    student_name: Optional[str] = None
    updated_by_id: Optional[uuid.UUID] = None
    updated_by_name: Optional[str] = None

class GradeUpdate(BaseModel):
    midterm_score: Optional[Decimal] = Field(None, ge=0.0, le=10.0)
    final_score: Optional[Decimal] = Field(None, ge=0.0, le=10.0)
    total_score: Optional[Decimal] = Field(None, ge=0.0, le=10.0)
