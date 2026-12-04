#!/bin/sh
if [ -z "${POSTGRES_APP_USER:-}" ] || [ -z "${POSTGRES_APP_PASSWORD:-}" ] || [ -z "${POSTGRES_DB:-}" ]; then
    echo "ERROR: POSTGRES_APP_USER, POSTGRES_APP_PASSWORD, and POSTGRES_DB must be set." >&2
    exit 1
fi

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
    -v app_user="$POSTGRES_APP_USER" \
    -v app_password="$POSTGRES_APP_PASSWORD" <<'EOSQL'
-- 1. Provision dedicated least-privilege application role (never superuser / table owner)
SELECT format(
    'CREATE ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION PASSWORD %L',
    :'app_user',
    :'app_password'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'app_user')
\gexec

SELECT format(
    'ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION PASSWORD %L',
    :'app_user',
    :'app_password'
)
\gexec

-- 2. Revoke default PUBLIC access on database, schema, tables, and sequences
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', current_database()) \gexec
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC;

-- 3. Grant minimal database connection and schema usage (no CREATE on schema public)
SELECT format('GRANT CONNECT ON DATABASE %I TO %I', current_database(), :'app_user') \gexec
SELECT format('GRANT USAGE ON SCHEMA public TO %I', :'app_user') \gexec

-- 4. Grant strictly required per-table privileges
-- users & students: SELECT, INSERT, UPDATE (no DELETE or TRUNCATE)
SELECT format('GRANT SELECT, INSERT, UPDATE ON TABLE users, students TO %I', :'app_user') \gexec

-- roles: read-only reference catalog
SELECT format('GRANT SELECT ON TABLE roles TO %I', :'app_user') \gexec

-- junction & enrollment tables: SELECT, INSERT, DELETE
SELECT format('GRANT SELECT, INSERT, DELETE ON TABLE user_roles, course_lecturers, enrollments TO %I', :'app_user') \gexec

-- courses: SELECT, INSERT, UPDATE, DELETE
SELECT format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE courses TO %I', :'app_user') \gexec

-- grades: SELECT, INSERT, UPDATE, DELETE (cascade-deleted when dropping an enrollment)
SELECT format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE grades TO %I', :'app_user') \gexec

-- audit_logs: strictly APPEND-ONLY (SELECT and INSERT only; UPDATE/DELETE/TRUNCATE denied)
SELECT format('GRANT SELECT, INSERT ON TABLE audit_logs TO %I', :'app_user') \gexec

-- sequences: usage and read-only select
SELECT format('GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO %I', :'app_user') \gexec
EOSQL
