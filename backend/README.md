# University Records System - Backend API

FastAPI backend following Clean Architecture with async SQLAlchemy 2.0 and Redis.

## Architecture
- `app/core`: Application config, DB session management, Redis connection, JWT & security helpers.
- `app/api/v1`: Route controllers and API routers.
- `app/models`: SQLAlchemy 2.0 ORM domain models.
- `app/schemas`: Pydantic v2 validation models.
- `app/services`: Pure business logic isolated from HTTP/DB layers.
- `app/repositories`: CRUD queries and data access layer.
- `app/middlewares`: Request logging, exception handling, and CORS.
- `tests`: Automated Pytest test suite with async fixtures.
