import uuid
from datetime import datetime
from typing import Any, Dict, Optional
from pydantic import BaseModel, ConfigDict

class AuditLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    timestamp: datetime
    acting_user_id: Optional[uuid.UUID] = None
    acting_username: str
    event_type: str
    target_resource: str
    result: str
    details: Optional[Dict[str, Any]] = None

class AuditLogStats(BaseModel):
    total_events: int
    privileged_rejections: int
    authentication_events: int
    tamper_proof_status: str = "Active (DB-level)"
