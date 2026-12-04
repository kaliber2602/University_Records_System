# Database Architecture & Management

This directory manages the storage layer for the University Records System.

## Stack
- **RDBMS**: PostgreSQL 16
- **Cache & Session**: Redis 7
- **Migrations**: Alembic / SQLAlchemy 2.0
- **Connection Driver**: `asyncpg` for async I/O

## Directory Structure
- `docker/`: Database initialization scripts (`init.sql`, extensions).
- `migrations/`: Alembic database migration scripts.
- `schemas/`: SQL DDL schemas and database documentation.
- `seeds/`: Seed scripts for initial departments, programs, and mock academic records.
- `redis/`: Redis cache keys, pub/sub schemas, and session configurations.
