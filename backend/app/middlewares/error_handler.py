import logging
from fastapi import Request, status
from fastapi.responses import JSONResponse

logger = logging.getLogger("app.security")

async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """
    Ensures no stack traces, SQL syntax errors, or sensitive environment details
    are exposed in API responses (Security Requirement 3.3).
    """
    logger.error(f"Unhandled Exception on {request.method} {request.url.path}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred. Request has been logged for security review.",
        }
    )
