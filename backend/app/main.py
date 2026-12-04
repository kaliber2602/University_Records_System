from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import RedirectResponse

from app.api.v1.api import api_router
from app.core.config import settings
from app.middlewares.error_handler import global_exception_handler

def create_application() -> FastAPI:
    application = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        openapi_url=f"{settings.API_V1_STR}/openapi.json",
        docs_url=f"{settings.API_V1_STR}/docs",
        redoc_url=f"{settings.API_V1_STR}/redoc",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.add_exception_handler(Exception, global_exception_handler)

    application.include_router(api_router, prefix=settings.API_V1_STR)

    @application.get("/health", tags=["Health"])
    async def health_check():
        return {
            "status": "healthy",
            "service": "University Records System API",
            "security": "Enforced (RBAC & Audit Logging Active)"
        }

    @application.get("/docs", include_in_schema=False)
    async def root_docs():
        return RedirectResponse(url=f"{settings.API_V1_STR}/docs")

    @application.get("/redoc", include_in_schema=False)
    async def root_redoc():
        return RedirectResponse(url=f"{settings.API_V1_STR}/redoc")

    return application

app = create_application()


