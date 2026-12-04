from datetime import datetime, timezone
from typing import Dict, Optional, Set
import redis.asyncio as aioredis
from app.core.config import settings

redis_client: Optional[aioredis.Redis] = None
_in_memory_blacklist: Set[str] = set()
_in_memory_user_revocations: Dict[str, float] = {}

async def get_redis_client() -> Optional[aioredis.Redis]:
    global redis_client
    if redis_client is None:
        try:
            client = aioredis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True
            )
            await client.ping()
            redis_client = client
        except Exception:
            redis_client = None
    return redis_client

async def blacklist_token(token_jti: str, expire_seconds: int = 86400) -> None:
    """Blacklist a JWT jti so it cannot be reused after logout (T04)."""
    client = await get_redis_client()
    if client:
        try:
            await client.set(f"bl_{token_jti}", "revoked", ex=expire_seconds)
            return
        except Exception:
            pass
    _in_memory_blacklist.add(token_jti)

async def is_token_blacklisted(token_jti: str) -> bool:
    """Check if token jti is in blacklist."""
    client = await get_redis_client()
    if client:
        try:
            res = await client.get(f"bl_{token_jti}")
            return res is not None
        except Exception:
            pass
    return token_jti in _in_memory_blacklist

async def revoke_user_tokens(user_id: str, expire_seconds: int = 86400) -> None:
    """Revoke all active tokens for a specific user upon password reset/change."""
    now_ts = datetime.now(timezone.utc).timestamp()
    client = await get_redis_client()
    if client:
        try:
            await client.set(f"user_revoked_{user_id}", str(now_ts), ex=expire_seconds)
            return
        except Exception:
            pass
    _in_memory_user_revocations[user_id] = now_ts

async def is_user_revoked(user_id: str, token_iat: Optional[float] = None) -> bool:
    """Check if tokens issued before revocation timestamp are invalidated."""
    client = await get_redis_client()
    revocation_ts: Optional[float] = None
    if client:
        try:
            val = await client.get(f"user_revoked_{user_id}")
            if val is not None:
                revocation_ts = float(val)
        except Exception:
            pass
    if revocation_ts is None:
        revocation_ts = _in_memory_user_revocations.get(user_id)

    if revocation_ts is not None:
        if token_iat is None:
            return True
        return float(token_iat) < revocation_ts
    return False
