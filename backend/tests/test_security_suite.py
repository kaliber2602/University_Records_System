import uuid
import pytest
from httpx import AsyncClient
from sqlalchemy import text
from app.core.database import AsyncSessionLocal

# Predefined UUIDs from seed-data.sql
STUDENT1_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1"
STUDENT2_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2"
COURSE1_ID = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1"  # Assigned to lecturer1
COURSE2_ID = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2"  # Assigned to lecturer2
GRADE1_ID = "dddddddd-dddd-dddd-dddd-ddddddddddd1"   # Student 1 in Course 1
GRADE3_ID = "dddddddd-dddd-dddd-dddd-ddddddddddd3"   # Student 2 in Course 2 (lecturer2)
STUDENT1_USER_ID = "55555555-5555-5555-5555-555555555551"

async def get_token_for(client: AsyncClient, username: str, password: str = "Password123!") -> str:
    res = await client.post("/api/v1/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200, f"Login failed for {username}: {res.text}"
    return res.json()["access_token"]


# ==============================================================================
# SECTION 1: AUTHENTICATION TESTS (T01 - T05)
# ==============================================================================

@pytest.mark.asyncio
async def test_t01_login_success(async_client: AsyncClient):
    """T01: Correct username and password -> Login succeeds."""
    res = await async_client.post("/api/v1/auth/login", json={
        "username": "student1",
        "password": "Password123!"
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "student" in data["roles"]


@pytest.mark.asyncio
async def test_t02_login_incorrect_password(async_client: AsyncClient):
    """T02: Incorrect password -> Login fails with a generic message."""
    res = await async_client.post("/api/v1/auth/login", json={
        "username": "student1",
        "password": "WrongPassword!"
    })
    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid username or password"


@pytest.mark.asyncio
async def test_t03_disabled_account_login(async_client: AsyncClient):
    """T03: Disabled account attempts login -> Login fails."""
    res = await async_client.post("/api/v1/auth/login", json={
        "username": "disabled_student",
        "password": "Password123!"
    })
    assert res.status_code in [401, 403]
    assert "disabled" in res.json()["detail"].lower()


@pytest.mark.asyncio
async def test_t04_session_reuse_after_logout(async_client: AsyncClient):
    """T04: Reuse session after logout -> Request is rejected."""
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    # Verify session is valid before logout
    res_before = await async_client.get("/api/v1/students/me/profile", headers=headers)
    assert res_before.status_code == 200

    # Logout
    logout_res = await async_client.post("/api/v1/auth/logout", headers=headers)
    assert logout_res.status_code == 200

    # Attempt to reuse the same token
    res_after = await async_client.get("/api/v1/students/me/profile", headers=headers)
    assert res_after.status_code == 401


@pytest.mark.asyncio
async def test_t05_inspect_user_table_no_plaintext():
    """T05: Inspect user table -> No plaintext passwords."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(text("SELECT username, password_hash FROM users"))
        rows = result.fetchall()
        assert len(rows) > 0
        for username, password_hash in rows:
            assert password_hash != "Password123!"
            assert password_hash.startswith("$2b$") or password_hash.startswith("$2a$")


# ==============================================================================
# SECTION 2: AUTHORIZATION TESTS (T06 - T17)
# ==============================================================================

@pytest.mark.asyncio
async def test_t06_student_views_own_grade(async_client: AsyncClient):
    """T06: Student views own grade -> Allowed."""
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.get("/api/v1/grades/my-grades", headers=headers)
    assert res.status_code == 200
    grades = res.json()
    assert isinstance(grades, list)
    assert len(grades) >= 1


@pytest.mark.asyncio
async def test_t07_student_accesses_another_student_record(async_client: AsyncClient):
    """T07: Student changes record identifier to another student -> Rejected."""
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    # student1 attempts to access student2's profile
    res = await async_client.get(f"/api/v1/students/{STUDENT2_ID}", headers=headers)
    assert res.status_code == 403
    assert "own records" in res.json()["detail"].lower()


@pytest.mark.asyncio
async def test_t08_student_modifies_grade_directly(async_client: AsyncClient):
    """T08: Student submits a grade-modification request directly -> Rejected."""
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.put(f"/api/v1/grades/{GRADE1_ID}", headers=headers, json={
        "midterm_score": 10.0
    })
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_t09_lecturer_views_assigned_course_roster(async_client: AsyncClient):
    """T09: Lecturer views assigned course roster -> Allowed."""
    token = await get_token_for(async_client, "lecturer1")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.get(f"/api/v1/courses/{COURSE1_ID}/roster", headers=headers)
    assert res.status_code == 200
    roster = res.json()
    assert len(roster) >= 1


@pytest.mark.asyncio
async def test_t10_lecturer_modifies_grade_in_assigned_course(async_client: AsyncClient):
    """T10: Lecturer modifies grade in assigned course -> Allowed and logged."""
    token = await get_token_for(async_client, "lecturer1")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.put(f"/api/v1/grades/{GRADE1_ID}", headers=headers, json={
        "midterm_score": 8.75,
        "final_score": 9.25
    })
    assert res.status_code == 200
    data = res.json()
    assert float(data["midterm_score"]) == 8.75
    assert float(data["final_score"]) == 9.25

    # Verify audit log was recorded
    async with AsyncSessionLocal() as session:
        log_res = await session.execute(
            text("SELECT result FROM audit_logs WHERE event_type = 'GRADE_MODIFIED' AND target_resource = :target ORDER BY timestamp DESC LIMIT 1"),
            {"target": f"grades:{GRADE1_ID}"}
        )
        row = log_res.first()
        assert row is not None
        assert row[0] == "SUCCESS"


@pytest.mark.asyncio
async def test_t11_lecturer_modifies_grade_in_unassigned_course(async_client: AsyncClient):
    """T11: Lecturer modifies grade in unassigned course -> Rejected and unchanged."""
    token = await get_token_for(async_client, "lecturer1")
    headers = {"Authorization": f"Bearer {token}"}

    # Lecturer 1 attempts to modify grade in Course 2 (taught by Lecturer 2)
    res = await async_client.put(f"/api/v1/grades/{GRADE3_ID}", headers=headers, json={
        "midterm_score": 5.0
    })
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_t12_registrar_creates_enrollment(async_client: AsyncClient):
    """T12: Registrar creates enrollment -> Allowed."""
    token = await get_token_for(async_client, "registrar_user")
    headers = {"Authorization": f"Bearer {token}"}

    test_sem = f"2026-2027-HK{uuid.uuid4().hex[:4]}"
    res = await async_client.post("/api/v1/enrollments/", headers=headers, json={
        "student_id": STUDENT2_ID,
        "course_id": COURSE2_ID,
        "semester": test_sem
    })
    assert res.status_code == 201
    assert res.json()["status"] == "ENROLLED"


@pytest.mark.asyncio
async def test_t13_registrar_modifies_grade(async_client: AsyncClient):
    """T13: Registrar modifies grade -> Rejected."""
    token = await get_token_for(async_client, "registrar_user")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.put(f"/api/v1/grades/{GRADE1_ID}", headers=headers, json={
        "midterm_score": 10.0
    })
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_t14_auditor_reads_logs(async_client: AsyncClient):
    """T14: Auditor reads logs -> Allowed."""
    token = await get_token_for(async_client, "auditor_user")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.get("/api/v1/audit/logs", headers=headers)
    assert res.status_code == 200
    logs = res.json()
    assert isinstance(logs, list)
    assert len(logs) >= 1


@pytest.mark.asyncio
async def test_t15_auditor_modifies_student_record(async_client: AsyncClient):
    """T15: Auditor modifies a student record -> Rejected."""
    token = await get_token_for(async_client, "auditor_user")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.put(f"/api/v1/students/{STUDENT1_ID}", headers=headers, json={
        "phone": "0999999999"
    })
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_t16_administrator_assigns_role(async_client: AsyncClient):
    """T16: Administrator assigns a role -> Allowed and logged."""
    token = await get_token_for(async_client, "admin_user")
    headers = {"Authorization": f"Bearer {token}"}

    # Admin assigns auditor role to student1
    res = await async_client.post(f"/api/v1/admin/users/{STUDENT1_USER_ID}/roles", headers=headers, json={
        "role_name": "auditor"
    })
    assert res.status_code == 200
    roles = [r["name"] for r in res.json()["roles"]]
    assert "auditor" in roles


@pytest.mark.asyncio
async def test_t17_administrator_views_grades_without_another_role(async_client: AsyncClient):
    """T17: Administrator views grades without another role -> Rejected."""
    token = await get_token_for(async_client, "admin_user")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.get("/api/v1/grades/", headers=headers)
    assert res.status_code == 403


# ==============================================================================
# SECTION 3: INJECTION & INPUT VALIDATION TESTS (T18 - T19)
# ==============================================================================

@pytest.mark.asyncio
async def test_t18_sql_injection_in_login(async_client: AsyncClient):
    """T18: SQL injection string is entered in login -> Handled safely."""
    sqli_payload = "' OR '1'='1' --"
    res = await async_client.post("/api/v1/auth/login", json={
        "username": sqli_payload,
        "password": "Password123!"
    })
    assert res.status_code == 401
    assert "Invalid username or password" in res.json()["detail"]


@pytest.mark.asyncio
async def test_t19_script_input_stored_and_displayed(async_client: AsyncClient):
    """T19: Script input is stored and displayed safely without execution."""
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    xss_payload = "<script>alert('xss')</script>"
    res = await async_client.put("/api/v1/students/me/contact", headers=headers, json={
        "address": xss_payload
    })
    assert res.status_code == 200
    data = res.json()
    assert data["address"] == xss_payload


# ==============================================================================
# SECTION 4: AUDIT LOG TESTS (T20)
# ==============================================================================

@pytest.mark.asyncio
async def test_t20_rejected_privileged_action_in_audit_log(async_client: AsyncClient):
    """T20: Rejected privileged action -> Rejection appears in audit log."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            text("SELECT event_type, result FROM audit_logs WHERE result = 'REJECTED' ORDER BY timestamp DESC LIMIT 1")
        )
        row = result.first()
        assert row is not None
        assert row[1] == "REJECTED"


# ==============================================================================
# SECTION 5: ORIGINAL TESTS (T21 - T25)
# ==============================================================================

@pytest.mark.asyncio
async def test_t21_student_cannot_modify_other_student_profile(async_client: AsyncClient):
    """T21: Student cannot modify profile of another student."""
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.put(f"/api/v1/students/{STUDENT2_ID}", headers=headers, json={
        "phone": "0988888888"
    })
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_t22_database_trigger_blocks_audit_log_tampering():
    """T22: Direct database UPDATE/DELETE on audit_logs is blocked by least-privilege RBAC and trigger."""
    async with AsyncSessionLocal() as session:
        with pytest.raises(Exception) as excinfo:
            await session.execute(text("UPDATE audit_logs SET result = 'FAILED'"))
            await session.commit()
        err = str(excinfo.value).lower()
        assert (
            "permission denied" in err
            or "security policy violation" in err
            or "append-only" in err
        )

    # Confirm append-only trigger remains installed and enabled on audit_logs
    async with AsyncSessionLocal() as session:
        trig_res = await session.execute(
            text(
                "SELECT tgenabled::text FROM pg_trigger "
                "WHERE tgname = 'trg_protect_audit_logs' "
                "AND tgrelid = 'audit_logs'::regclass"
            )
        )
        row = trig_res.first()
        assert row is not None
        assert row[0] in ("O", "A")


@pytest.mark.asyncio
async def test_t23_registrar_cannot_assign_roles(async_client: AsyncClient):
    """T23: Registrar cannot access admin role assignment endpoint."""
    token = await get_token_for(async_client, "registrar_user")
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.post(f"/api/v1/admin/users/{STUDENT1_USER_ID}/roles", headers=headers, json={
        "role_name": "admin"
    })
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_t24_malformed_token_rejected(async_client: AsyncClient):
    """T24: Malformed or forged JWT token is rejected."""
    headers = {"Authorization": "Bearer forged.invalid.token"}
    res = await async_client.get("/api/v1/students/me/profile", headers=headers)
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_t25_multi_role_user_enjoys_union_of_permissions(async_client: AsyncClient):
    """T25: User with multiple roles (student + auditor) can access both student and auditor endpoints."""
    # student1 now has both 'student' and 'auditor' roles (from T16)
    token = await get_token_for(async_client, "student1")
    headers = {"Authorization": f"Bearer {token}"}

    # Can access student endpoint
    res_student = await async_client.get("/api/v1/students/me/profile", headers=headers)
    assert res_student.status_code == 200

    # Can also access auditor endpoint
    res_auditor = await async_client.get("/api/v1/audit/logs", headers=headers)
    assert res_auditor.status_code == 200


# ==============================================================================
# SECTION 6: EXTENDED AUDIT & LIFECYCLE TESTS (T26 - T30)
# ==============================================================================

@pytest.mark.asyncio
async def test_t26_admin_creates_user_with_student_role(async_client: AsyncClient):
    """T26: Admin provisions a new user with student role in 1 atomic transaction (DEC-01)."""
    token = await get_token_for(async_client, "admin_user")
    headers = {"Authorization": f"Bearer {token}"}

    unique_suffix = uuid.uuid4().hex[:6]
    payload = {
        "username": f"stu_new_{unique_suffix}",
        "email": f"stu_{unique_suffix}@tdtu.edu.vn",
        "password": "Password123!",
        "roles": ["student"],
        "student_code": f"SV_{unique_suffix}".upper(),
        "full_name": f"New Student {unique_suffix}",
        "phone": "0912345678",
        "address": "19 Nguyen Huu Tho, Q7, TP.HCM"
    }

    res = await async_client.post("/api/v1/admin/users", headers=headers, json=payload)
    assert res.status_code == 201
    user_data = res.json()
    assert user_data["username"] == payload["username"]
    role_names = [r["name"] for r in user_data["roles"]]
    assert "student" in role_names

    # Verify audit log USER_CREATED and STUDENT_CREATED
    async with AsyncSessionLocal() as session:
        log_res = await session.execute(
            text(f"SELECT event_type, result FROM audit_logs WHERE target_resource = 'users:{user_data['id']}'")
        )
        log_row = log_res.first()
        assert log_row is not None
        assert log_row[0] == "USER_CREATED"
        assert log_row[1] == "SUCCESS"


@pytest.mark.asyncio
async def test_t27_admin_resets_user_password_and_revokes_session(async_client: AsyncClient):
    """T27: Admin resets password -> Old session revoked, login with new password succeeds."""
    admin_token = await get_token_for(async_client, "admin_user")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Create a dedicated student user for this test
    suffix = uuid.uuid4().hex[:6]
    username = f"reset_test_{suffix}"
    email = f"{username}@tdtu.edu.vn"
    initial_pwd = "Password123!"

    create_res = await async_client.post("/api/v1/admin/users", headers=admin_headers, json={
        "username": username,
        "email": email,
        "password": initial_pwd,
        "roles": ["student"],
        "student_code": f"SR_{suffix}".upper(),
        "full_name": f"Reset Student {suffix}"
    })
    assert create_res.status_code == 201
    user_id = create_res.json()["id"]

    # 2. Get active session for this user
    old_token = await get_token_for(async_client, username, initial_pwd)
    user_headers = {"Authorization": f"Bearer {old_token}"}

    # Verify token works before reset
    res_before = await async_client.get("/api/v1/students/me/profile", headers=user_headers)
    assert res_before.status_code == 200

    # 3. Admin resets user password
    new_pwd = "NewSecretPass456!"
    reset_res = await async_client.post(
        f"/api/v1/admin/users/{user_id}/reset-password",
        headers=admin_headers,
        json={"new_password": new_pwd}
    )
    assert reset_res.status_code == 200

    # 4. Old token MUST now be rejected
    res_after = await async_client.get("/api/v1/students/me/profile", headers=user_headers)
    assert res_after.status_code == 401

    # 5. Login with old password fails
    fail_login = await async_client.post("/api/v1/auth/login", json={
        "username": username,
        "password": initial_pwd
    })
    assert fail_login.status_code == 401

    # 6. Login with new password succeeds
    success_login = await async_client.post("/api/v1/auth/login", json={
        "username": username,
        "password": new_pwd
    })
    assert success_login.status_code == 200

    # 7. Verify audit log PASSWORD_RESET
    async with AsyncSessionLocal() as session:
        log_res = await session.execute(
            text(f"SELECT event_type, result FROM audit_logs WHERE event_type = 'PASSWORD_RESET' AND target_resource = 'users:{user_id}'")
        )
        assert log_res.first() is not None


@pytest.mark.asyncio
async def test_t28_user_self_service_change_password(async_client: AsyncClient):
    """T28: Authenticated user self-services password change and invalidates old sessions."""
    admin_token = await get_token_for(async_client, "admin_user")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Create a dedicated student user for this test
    suffix = uuid.uuid4().hex[:6]
    username = f"change_test_{suffix}"
    email = f"{username}@tdtu.edu.vn"
    initial_pwd = "Password123!"

    create_res = await async_client.post("/api/v1/admin/users", headers=admin_headers, json={
        "username": username,
        "email": email,
        "password": initial_pwd,
        "roles": ["student"],
        "student_code": f"SC_{suffix}".upper(),
        "full_name": f"Change Student {suffix}"
    })
    assert create_res.status_code == 201

    # 2. Login to get initial session
    user_token = await get_token_for(async_client, username, initial_pwd)
    headers = {"Authorization": f"Bearer {user_token}"}

    # 3. Change password
    new_pwd = "BrandNewPassword789!"
    change_res = await async_client.post("/api/v1/auth/change-password", headers=headers, json={
        "current_password": initial_pwd,
        "new_password": new_pwd
    })
    assert change_res.status_code == 200

    # 4. Old session revoked
    res_revoked = await async_client.get("/api/v1/students/me/profile", headers=headers)
    assert res_revoked.status_code == 401

    # 5. Login with new password works
    login_res = await async_client.post("/api/v1/auth/login", json={
        "username": username,
        "password": new_pwd
    })
    assert login_res.status_code == 200


@pytest.mark.asyncio
async def test_t29_registrar_unassigns_lecturer_from_course(async_client: AsyncClient):
    """T29: Registrar removes lecturer from course -> Allowed and logged."""
    token = await get_token_for(async_client, "registrar_user")
    headers = {"Authorization": f"Bearer {token}"}

    LECTURER1_ID = "44444444-4444-4444-4444-444444444441"
    # Unassign lecturer1 from COURSE1
    res = await async_client.delete(f"/api/v1/courses/{COURSE1_ID}/lecturers/{LECTURER1_ID}", headers=headers)
    assert res.status_code == 200
    course_data = res.json()
    lec_ids = [l["id"] for l in course_data["lecturers"]]
    assert LECTURER1_ID not in lec_ids

    # Re-assign back so other tests aren't broken
    reassign_res = await async_client.post(f"/api/v1/courses/{COURSE1_ID}/lecturers", headers=headers, json={
        "lecturer_id": LECTURER1_ID
    })
    assert reassign_res.status_code == 200


@pytest.mark.asyncio
async def test_t30_unauthorized_access_audit_logging(async_client: AsyncClient):
    """T30: Unauthorized access attempts trigger UNAUTHORIZED_ACCESS_REJECTED in audit logs."""
    admin_token = await get_token_for(async_client, "admin_user")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Admin unauthorized to view grades
    res = await async_client.get("/api/v1/grades/", headers=admin_headers)
    assert res.status_code == 403

    # Check audit log contains rejection
    async with AsyncSessionLocal() as session:
        log_res = await session.execute(
            text("SELECT event_type, result FROM audit_logs WHERE event_type = 'UNAUTHORIZED_ACCESS_REJECTED' AND target_resource = 'grades' ORDER BY timestamp DESC LIMIT 1")
        )
        row = log_res.first()
        assert row is not None
        assert row[0] == "UNAUTHORIZED_ACCESS_REJECTED"
        assert row[1] == "REJECTED"


@pytest.mark.asyncio
async def test_t31_least_privilege_database_account():
    """T31 (Sec 3.3 Req 6): Application connects with a non-superuser least-privilege DB role."""
    async with AsyncSessionLocal() as session:
        role_res = await session.execute(
            text(
                "SELECT current_user, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls "
                "FROM pg_roles WHERE rolname = current_user"
            )
        )
        current_user, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls = role_res.one()
        assert current_user != "postgres"
        assert rolsuper is False
        assert rolcreatedb is False
        assert rolcreaterole is False
        assert rolbypassrls is False

        priv_res = await session.execute(
            text(
                "SELECT "
                "has_schema_privilege(current_user, 'public', 'CREATE'), "
                "has_table_privilege(current_user, 'audit_logs', 'SELECT'), "
                "has_table_privilege(current_user, 'audit_logs', 'INSERT'), "
                "has_table_privilege(current_user, 'audit_logs', 'UPDATE'), "
                "has_table_privilege(current_user, 'audit_logs', 'DELETE'), "
                "has_table_privilege(current_user, 'audit_logs', 'TRUNCATE'), "
                "has_table_privilege(current_user, 'roles', 'INSERT'), "
                "has_table_privilege(current_user, 'users', 'DELETE')"
            )
        )
        (
            schema_create,
            audit_select,
            audit_insert,
            audit_update,
            audit_delete,
            audit_truncate,
            roles_insert,
            users_delete,
        ) = priv_res.one()

        assert schema_create is False
        assert audit_select is True
        assert audit_insert is True
        assert audit_update is False
        assert audit_delete is False
        assert audit_truncate is False
        assert roles_insert is False
        assert users_delete is False


@pytest.mark.asyncio
async def test_t32_no_hardcoded_secrets_in_config():
    """T32 (Sec 3.3 Req 5): Config rejects missing or default/placeholder secrets and superuser."""
    from pydantic import ValidationError
    from app.core.config import Settings

    assert Settings.model_fields["SECRET_KEY"].is_required()
    assert Settings.model_fields["POSTGRES_PASSWORD"].is_required()
    assert Settings.model_fields["POSTGRES_USER"].is_required()

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            SECRET_KEY="x" * 32,
            POSTGRES_USER="postgres",
            POSTGRES_PASSWORD="StrongAppPassword123!",
        )

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            SECRET_KEY="CHANGE_ME_GENERATE_64_CHAR_HEX_SECRET",
            POSTGRES_USER="urs_app",
            POSTGRES_PASSWORD="StrongAppPassword123!",
        )

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            SECRET_KEY="a" * 32,
            POSTGRES_USER="urs_app",
            POSTGRES_PASSWORD="postgres",
        )
