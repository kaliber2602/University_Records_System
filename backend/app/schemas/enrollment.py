import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field

class EnrollmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    student_id: uuid.UUID
    course_id: uuid.UUID
    semester: str
    status: str
    student_code: Optional[str] = None
    student_name: Optional[str] = None
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    credits: Optional[int] = None

class EnrollmentCreate(BaseModel):
    student_id: uuid.UUID
    course_id: uuid.UUID
    semester: str = Field(
        ...,
        min_length=4,
        max_length=30,
        description="Standard semester format, e.g. 2026-2027-HK1"
    )
