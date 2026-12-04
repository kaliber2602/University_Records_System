import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field

class StudentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    student_code: str
    full_name: str
    phone: Optional[str] = None
    address: Optional[str] = None

class StudentCreate(BaseModel):
    user_id: uuid.UUID
    student_code: str = Field(..., min_length=3, max_length=20)
    full_name: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=255)

class StudentUpdateContact(BaseModel):
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=255)
