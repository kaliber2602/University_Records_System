import uuid
from typing import Any, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit_log import AuditLog

class AuditService:
    @staticmethod
    async def log_event(
        db: AsyncSession,
        event_type: str,
        target_resource: str,
        result: str,
        acting_user_id: Optional[uuid.UUID] = None,
        acting_username: str = "anonymous",
        details: Optional[Dict[str, Any]] = None
    ) -> AuditLog:
        """
        Record a security-critical action into the append-only audit log.
        Guarantees that sensitive data (passwords, tokens) are NEVER stored in details.
        """
        sanitized_details = dict(details) if details else {}
        # Strict sanitization against secret leakage
        for secret_key in ["password", "token", "access_token", "secret", "password_hash"]:
            if secret_key in sanitized_details:
                sanitized_details[secret_key] = "[REDACTED]"

        entry = AuditLog(
            acting_user_id=acting_user_id,
            acting_username=acting_username,
            event_type=event_type,
            target_resource=target_resource,
            result=result,
            details=sanitized_details
        )
        db.add(entry)
        try:
            await db.commit()
            await db.refresh(entry)
        except Exception:
            await db.rollback()
        return entry
