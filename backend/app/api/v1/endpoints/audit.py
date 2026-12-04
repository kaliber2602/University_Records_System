from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.audit_log import AuditLog
from app.models.user import User
from app.schemas.audit_log import AuditLogRead, AuditLogStats

router = APIRouter()

@router.get("/stats", response_model=AuditLogStats)
async def get_audit_stats(
    current_user: User = Depends(require_roles("auditor")),
    db: AsyncSession = Depends(get_db)
):
    """
    Get aggregate audit statistics across the entire database.
    Calculated via database-level COUNT queries for real-time accuracy.
    """
    total_stmt = select(func.count(AuditLog.id))
    total_res = await db.execute(total_stmt)
    total_events = total_res.scalar() or 0

    rejections_stmt = select(func.count(AuditLog.id)).where(AuditLog.result == "REJECTED")
    rejections_res = await db.execute(rejections_stmt)
    privileged_rejections = rejections_res.scalar() or 0

    auth_stmt = select(func.count(AuditLog.id)).where(
        or_(
            AuditLog.event_type.like("LOGIN%"),
            AuditLog.event_type == "LOGOUT"
        )
    )
    auth_res = await db.execute(auth_stmt)
    authentication_events = auth_res.scalar() or 0

    return AuditLogStats(
        total_events=total_events,
        privileged_rejections=privileged_rejections,
        authentication_events=authentication_events,
        tamper_proof_status="Active (DB-level)"
    )

@router.get("/logs", response_model=List[AuditLogRead])
async def read_audit_logs(
    limit: int = Query(50, ge=1, le=500),
    event_type: Optional[str] = None,
    current_user: User = Depends(require_roles("auditor")),
    db: AsyncSession = Depends(get_db)
):
    """
    T14: Auditor reads logs -> Allowed.
    Non-auditors will be rejected by require_roles('auditor').
    """
    stmt = select(AuditLog).order_by(AuditLog.timestamp.desc()).limit(limit)
    if event_type:
        stmt = stmt.where(AuditLog.event_type == event_type)

    result = await db.execute(stmt)
    logs = result.scalars().all()
    return logs
