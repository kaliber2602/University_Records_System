from datetime import datetime
from pydantic import BaseModel, ConfigDict

class CoreSchema(BaseModel):
    """Base schema for all Pydantic schemas."""
    model_config = ConfigDict(from_attributes=True)

class TimestampSchema(CoreSchema):
    created_at: datetime
    updated_at: datetime
