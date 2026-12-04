import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class RoleRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: Optional[str] = None

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    username: str
    email: str
    is_active: bool
    roles: List[RoleRead]
    created_at: datetime

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    roles: Optional[List[str]] = Field(default=["student"])
    # Student profile fields (used when "student" in roles)
    student_code: Optional[str] = Field(None, min_length=2, max_length=20)
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None

class UserRoleAssign(BaseModel):
    role_name: str = Field(..., min_length=1, max_length=50)

class UserStatusUpdate(BaseModel):
    is_active: bool

class UserResetPasswordRequest(BaseModel):
    new_password: str = Field(..., min_length=8, max_length=128)

class UserChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)
