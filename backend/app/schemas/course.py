import uuid
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

class CourseLecturerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    username: str

class CourseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    course_code: str
    course_name: str
    credits: int
    lecturers: Optional[List[CourseLecturerRead]] = []

class CourseCreate(BaseModel):
    course_code: str = Field(..., min_length=2, max_length=20)
    course_name: str = Field(..., min_length=2, max_length=150)
    credits: int = Field(..., ge=1, le=10)

class CourseUpdate(BaseModel):
    course_name: Optional[str] = Field(None, min_length=2, max_length=150)
    credits: Optional[int] = Field(None, ge=1, le=10)

class CourseAssignLecturer(BaseModel):
    lecturer_id: uuid.UUID

class SemesterItem(BaseModel):
    code: str
    academic_year: str
    term: str
    is_current: bool = False

class SemestersResponse(BaseModel):
    current_semester: str
    academic_year: str
    semester_name: str
    available_semesters: List[SemesterItem]
