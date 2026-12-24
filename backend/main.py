import hashlib
import os
import secrets

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pymysql
from pymysql.cursors import DictCursor
from dotenv import load_dotenv


load_dotenv(override=True)

MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = int(os.getenv("MYSQL_PORT", "3306"))
MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "Mahesh@developer123")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "monkey_coconut_management")


class AdminRegister(BaseModel):
    name: str
    email: str
    phone: str
    password: str


class AdminLogin(BaseModel):
    email: str
    password: str


class LabourRegister(BaseModel):
    name: str
    email: str
    phone: str
    password: str


class LabourAdminUpdate(BaseModel):
    name: str
    phone: str
    password: str


class LabourLogin(BaseModel):
    phone: str
    password: str


class LabourProfileUpdate(BaseModel):
    email: str
    profile_picture: str = ""
    assigned_work: str = ""


class WorkAssignment(BaseModel):
    email: str
    work_type: str
    work_date: str
    location: str = ""


class LabourAttendance(BaseModel):
    email: str
    attendance_date: str
    work_type: str
    status: str = "Present"


class LabourSalary(BaseModel):
    email: str
    amount: float
    payment_date: str
    status: str = "Paid"
    transaction_type: str = "Credited"
    note: str = ""


class FarmRecord(BaseModel):
    farm_name: str
    owner_name: str
    place: str = ""
    advance_amount: float
    advance_date: str
    farm_picture: str = ""


class LabourAdvance(BaseModel):
    email: str
    amount: float
    advance_date: str
    advance_time: str
    note: str = ""


app = FastAPI(title="Plantation Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_connection():
    return pymysql.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        database=MYSQL_DATABASE,
        cursorclass=DictCursor,
        autocommit=True,
        charset="utf8mb4",
    )


def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    password_salt = salt or secrets.token_hex(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        password_salt.encode("utf-8"),
        200_000,
    ).hex()
    return password_hash, password_salt


@app.on_event("startup")
def initialize_database():
    server_connection = pymysql.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        autocommit=True,
        charset="utf8mb4",
    )
    try:
        with server_connection.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{MYSQL_DATABASE}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
    finally:
        server_connection.close()

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS admins (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    phone VARCHAR(50) NOT NULL,
                    password_hash VARCHAR(64) NOT NULL,
                    password_salt VARCHAR(32) NOT NULL
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS labours (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    phone VARCHAR(50) NOT NULL,
                    password_hash VARCHAR(64) NOT NULL,
                    password_salt VARCHAR(32) NOT NULL,
                    password_plain VARCHAR(255) NULL,
                    profile_picture MEDIUMTEXT NULL,
                    assigned_work VARCHAR(100) NULL
                )
                """
            )
            cursor.execute(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS "
                "WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'labours'",
                (MYSQL_DATABASE,),
            )
            labour_columns = {row["COLUMN_NAME"] for row in cursor.fetchall()}
            if "profile_picture" not in labour_columns:
                cursor.execute("ALTER TABLE labours ADD COLUMN profile_picture MEDIUMTEXT NULL")
            if "assigned_work" not in labour_columns:
                cursor.execute("ALTER TABLE labours ADD COLUMN assigned_work VARCHAR(100) NULL")
            if "password_plain" not in labour_columns:
                cursor.execute("ALTER TABLE labours ADD COLUMN password_plain VARCHAR(255) NULL")
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS work_assignments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    labour_email VARCHAR(255) NOT NULL,
                    work_type VARCHAR(100) NOT NULL,
                    work_date VARCHAR(20) NOT NULL,
                    location VARCHAR(255) NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS labour_attendance (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    labour_email VARCHAR(255) NOT NULL,
                    attendance_date VARCHAR(20) NOT NULL,
                    work_type VARCHAR(100) NOT NULL,
                    status VARCHAR(20) NOT NULL,
                    UNIQUE KEY unique_labour_attendance (labour_email, attendance_date)
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS labour_salaries (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    labour_email VARCHAR(255) NOT NULL,
                    amount DECIMAL(10,2) NOT NULL,
                    payment_date VARCHAR(20) NOT NULL,
                    status VARCHAR(20) NOT NULL,
                    note VARCHAR(255) NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            cursor.execute(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS "
                "WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'labour_salaries'",
                (MYSQL_DATABASE,),
            )
            salary_columns = {row["COLUMN_NAME"] for row in cursor.fetchall()}
            if "note" not in salary_columns:
                cursor.execute("ALTER TABLE labour_salaries ADD COLUMN note VARCHAR(255) NULL")
            if "transaction_type" not in salary_columns:
                cursor.execute(
                    "ALTER TABLE labour_salaries "
                    "ADD COLUMN transaction_type VARCHAR(20) NOT NULL DEFAULT 'Credited'"
                )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS labour_advances (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    labour_email VARCHAR(255) NOT NULL,
                    amount DECIMAL(10,2) NOT NULL,
                    advance_date VARCHAR(20) NOT NULL,
                    advance_time VARCHAR(20) NOT NULL,
                    note VARCHAR(255) NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS farms (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    farm_name VARCHAR(255) NOT NULL,
                    owner_name VARCHAR(255) NOT NULL,
                    place VARCHAR(255) NULL,
                    advance_amount DECIMAL(12,2) NOT NULL,
                    advance_date VARCHAR(20) NOT NULL,
                    farm_picture MEDIUMTEXT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            cursor.execute(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS "
                "WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'farms'",
                (MYSQL_DATABASE,),
            )
            farm_columns = {row["COLUMN_NAME"] for row in cursor.fetchall()}
            if "place" not in farm_columns:
                cursor.execute("ALTER TABLE farms ADD COLUMN place VARCHAR(255) NULL")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/admin/register")
def register_admin(admin: AdminRegister):
    name = admin.name.strip()
    email = admin.email.strip().lower()
    phone = admin.phone.strip()

    if not name or not email or not phone:
        raise HTTPException(status_code=400, detail="Name, email and phone are required")
    if len(admin.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters",
        )

    password_hash, password_salt = hash_password(admin.password)

    try:
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO admins (name, email, phone, password_hash, password_salt)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (name, email, phone, password_hash, password_salt),
                )
    except pymysql.IntegrityError:
        raise HTTPException(status_code=409, detail="An admin with this email already exists")

    return {"message": "Admin registration successful"}


@app.post("/api/admin/login")
def login_admin(admin: AdminLogin):
    email = admin.email.strip().lower()

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT name, password_hash, password_salt FROM admins WHERE email = %s",
                (email,),
            )
            record = cursor.fetchone()

    if record is None:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    password_hash, _ = hash_password(admin.password, record["password_salt"])
    if not secrets.compare_digest(password_hash, record["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "access_token": secrets.token_urlsafe(32),
        "name": record["name"],
    }


@app.post("/api/labour/register")
def register_labour(labour: LabourRegister):
    name = labour.name.strip()
    email = labour.email.strip().lower()
    phone = labour.phone.strip()

    if not name or not email or not phone:
        raise HTTPException(status_code=400, detail="Name, email and phone are required")
    if len(labour.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters",
        )

    password_hash, password_salt = hash_password(labour.password)

    try:
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO labours (name, email, phone, password_hash, password_salt, password_plain)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    (name, email, phone, password_hash, password_salt, labour.password),
                )
    except pymysql.IntegrityError:
        raise HTTPException(status_code=409, detail="A labour with this email already exists")

    return {"message": "Labour registration successful"}


@app.post("/api/labour/login")
def login_labour(labour: LabourLogin):
    phone = labour.phone.strip()

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT name, email, phone, password_hash, password_salt FROM labours WHERE phone = %s",
                (phone,),
            )
            record = cursor.fetchone()

    if record is None:
        raise HTTPException(status_code=401, detail="Invalid phone number or password")

    password_hash, _ = hash_password(labour.password, record["password_salt"])
    if not secrets.compare_digest(password_hash, record["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "access_token": secrets.token_urlsafe(32),
        "name": record["name"],
        "email": record["email"],
        "phone": record["phone"],
    }


@app.post("/api/admin/labours")
def create_labour_by_admin(labour: LabourRegister):
    name = labour.name.strip()
    email = labour.email.strip().lower()
    phone = labour.phone.strip()

    if not name or not email or not phone:
        raise HTTPException(status_code=400, detail="Name, email and phone are required")
    if len(labour.password) < 8:
        raise HTTPException(status_code=400, detail="Password must contain at least 8 characters")

    password_hash, password_salt = hash_password(labour.password)
    try:
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO labours (name, email, phone, password_hash, password_salt, password_plain)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    (name, email, phone, password_hash, password_salt, labour.password),
                )
    except pymysql.IntegrityError:
        raise HTTPException(status_code=409, detail="A labour with this email already exists")
    return {"message": "Labour account created successfully"}


@app.get("/api/admin/labours")
def list_labours():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, name, email, phone, password_plain FROM labours ORDER BY id DESC"
            )
            records = cursor.fetchall()

    return [
        {
            "id": record["id"],
            "name": record["name"],
            "email": record["email"],
            "phone": record["phone"],
            "password": record["password_plain"] or "Not available",
        }
        for record in records
    ]


@app.put("/api/admin/labours/{labour_id}")
def update_labour_by_admin(labour_id: int, labour: LabourAdminUpdate):
    name = labour.name.strip()
    phone = labour.phone.strip()
    if not name or not phone:
        raise HTTPException(status_code=400, detail="Name and phone number are required")
    if len(labour.password) < 8:
        raise HTTPException(status_code=400, detail="Password must contain at least 8 characters")

    password_hash, password_salt = hash_password(labour.password)
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "UPDATE labours SET name=%s, phone=%s, password_hash=%s, "
                "password_salt=%s, password_plain=%s WHERE id=%s",
                (name, phone, password_hash, password_salt, labour.password, labour_id),
            )
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Labour not found")
    return {"message": "Labour updated successfully"}


@app.delete("/api/admin/labours/{labour_id}")
def delete_labour_by_admin(labour_id: int):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM labours WHERE id=%s", (labour_id,))
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Labour not found")
    return {"message": "Labour deleted successfully"}


@app.get("/api/labour/profile")
def labour_profile(email: str):
    email = email.strip().lower()
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, name, email, phone, profile_picture, assigned_work "
                "FROM labours WHERE email = %s",
                (email,),
            )
            record = cursor.fetchone()
    if record is None:
        raise HTTPException(status_code=404, detail="Labour not found")
    return record


@app.put("/api/labour/profile")
def update_labour_profile(profile: LabourProfileUpdate):
    email = profile.email.strip().lower()
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "UPDATE labours SET profile_picture = %s, assigned_work = %s WHERE email = %s",
                (profile.profile_picture, profile.assigned_work, email),
            )
    return {"message": "Profile updated"}


@app.post("/api/admin/work")
def assign_labour_work(assignment: WorkAssignment):
    work_type = assignment.work_type.strip()
    if work_type not in ("Tree Climber", "Coconut Loader"):
        raise HTTPException(status_code=400, detail="Work must be Tree Climber or Coconut Loader")
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO work_assignments (labour_email, work_type, work_date, location) "
                "VALUES (%s, %s, %s, %s)",
                (assignment.email.strip().lower(), work_type, assignment.work_date, assignment.location.strip()),
            )
            cursor.execute(
                "UPDATE labours SET assigned_work = %s WHERE email = %s",
                (work_type, assignment.email.strip().lower()),
            )
    return {"message": "Work assigned"}


@app.get("/api/labour/work")
def labour_work(email: str):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT work_type, work_date, location, created_at "
                "FROM work_assignments WHERE labour_email = %s ORDER BY work_date DESC, id DESC",
                (email.strip().lower(),),
            )
            return cursor.fetchall()


@app.post("/api/labour/attendance")
def save_labour_attendance(attendance: LabourAttendance):
    if attendance.work_type not in ("Tree Climber", "Coconut Loader"):
        raise HTTPException(status_code=400, detail="Work must be Tree Climber or Coconut Loader")
    try:
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO labour_attendance "
                    "(labour_email, attendance_date, work_type, status) "
                    "VALUES (%s, %s, %s, %s) "
                    "ON DUPLICATE KEY UPDATE work_type = VALUES(work_type), status = VALUES(status)",
                    (
                        attendance.email.strip().lower(),
                        attendance.attendance_date,
                        attendance.work_type,
                        attendance.status,
                    ),
                )
    except pymysql.Error as error:
        raise HTTPException(status_code=500, detail=f"Unable to save attendance: {error}")
    return {"message": "Attendance saved"}


@app.get("/api/labour/attendance")
def labour_attendance(email: str):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT attendance_date, work_type, status FROM labour_attendance "
                "WHERE labour_email = %s ORDER BY attendance_date DESC",
                (email.strip().lower(),),
            )
            return cursor.fetchall()


@app.post("/api/admin/salary")
def add_labour_salary(salary: LabourSalary):
    if salary.amount < 0:
        raise HTTPException(status_code=400, detail="Salary amount cannot be negative")
    transaction_type = salary.transaction_type.strip().title()
    if transaction_type not in {"Credited", "Debited"}:
        raise HTTPException(status_code=400, detail="Transaction type must be Credited or Debited")
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO labour_salaries (labour_email, amount, payment_date, status, transaction_type, note) "
                "VALUES (%s, %s, %s, %s, %s, %s)",
                (
                    salary.email.strip().lower(),
                    salary.amount,
                    salary.payment_date,
                    salary.status,
                    transaction_type,
                    salary.note.strip(),
                ),
            )
    return {"message": "Salary added"}


@app.get("/api/labour/salary")
def labour_salary(email: str):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT amount, payment_date, status, transaction_type, note FROM labour_salaries "
                "WHERE labour_email = %s ORDER BY payment_date DESC, id DESC",
                (email.strip().lower(),),
            )
            return cursor.fetchall()


@app.post("/api/admin/farms")
def add_farm(farm: FarmRecord):
    farm_name = farm.farm_name.strip()
    owner_name = farm.owner_name.strip()
    if not farm_name or not owner_name:
        raise HTTPException(status_code=400, detail="Farm name and owner name are required")
    if farm.advance_amount < 0:
        raise HTTPException(status_code=400, detail="Advance amount cannot be negative")
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO farms "
                "(farm_name, owner_name, place, advance_amount, advance_date, farm_picture) "
                "VALUES (%s, %s, %s, %s, %s, %s)",
                (farm_name, owner_name, farm.place.strip(), farm.advance_amount, farm.advance_date, farm.farm_picture),
            )
    return {"message": "Farm added successfully"}


@app.get("/api/admin/farms")
def list_farms():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, farm_name, owner_name, place, advance_amount, advance_date, farm_picture "
                "FROM farms ORDER BY id DESC"
            )
            records = cursor.fetchall()
    return records


@app.put("/api/admin/farms/{farm_id}")
def edit_farm(farm_id: int, farm: FarmRecord):
    farm_name = farm.farm_name.strip()
    owner_name = farm.owner_name.strip()
    if not farm_name or not owner_name:
        raise HTTPException(status_code=400, detail="Farm name and owner name are required")
    if farm.advance_amount < 0:
        raise HTTPException(status_code=400, detail="Advance amount cannot be negative")
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "UPDATE farms SET farm_name=%s, owner_name=%s, place=%s, advance_amount=%s, "
                "advance_date=%s, farm_picture=%s WHERE id=%s",
                (farm_name, owner_name, farm.place.strip(), farm.advance_amount, farm.advance_date, farm.farm_picture, farm_id),
            )
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Farm not found")
    return {"message": "Farm updated successfully"}


@app.delete("/api/admin/farms/{farm_id}")
def delete_farm(farm_id: int):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM farms WHERE id=%s", (farm_id,))
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Farm not found")
    return {"message": "Farm deleted successfully"}


@app.get("/api/admin/attendance")
def list_labour_attendance():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT a.attendance_date, a.work_type, a.status, "
                "l.id AS labour_id, l.name AS labour_name, l.email AS labour_email, "
                "l.profile_picture AS labour_profile_picture "
                "FROM labour_attendance a "
                "LEFT JOIN labours l ON l.email = a.labour_email "
                "ORDER BY a.attendance_date DESC, l.name ASC"
            )
            return cursor.fetchall()


@app.get("/api/admin/payments")
def list_labour_payments():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT s.id, s.amount, s.payment_date, s.status, s.transaction_type, s.note, "
                "l.name AS labour_name, l.email AS labour_email, l.profile_picture AS labour_profile_picture "
                "FROM labour_salaries s "
                "LEFT JOIN labours l ON l.email = s.labour_email "
                "ORDER BY s.payment_date DESC, s.id DESC"
            )
            records = cursor.fetchall()
    return [
        {
            **record,
            "amount": float(record["amount"]),
        }
        for record in records
    ]


@app.get("/api/admin/reports")
def admin_reports():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) AS count FROM labours")
            total_labours = cursor.fetchone()["count"]
            cursor.execute("SELECT COUNT(*) AS count FROM farms")
            total_farms = cursor.fetchone()["count"]
            cursor.execute("SELECT COUNT(*) AS count FROM labour_attendance")
            attendance_records = cursor.fetchone()["count"]
            cursor.execute(
                "SELECT COUNT(*) AS count FROM labour_attendance WHERE status = 'Present'"
            )
            present_records = cursor.fetchone()["count"]
            cursor.execute("SELECT COALESCE(SUM(amount), 0) AS total FROM labour_salaries")
            total_payments = cursor.fetchone()["total"]
            cursor.execute(
                "SELECT COUNT(*) AS count FROM labour_salaries "
                "WHERE status IN ('Paid', 'Paid Salary')"
            )
            paid_payments = cursor.fetchone()["count"]
            cursor.execute(
                "SELECT COUNT(*) AS count FROM labour_salaries "
                "WHERE status IN ('Pending', 'Expense')"
            )
            pending_payments = cursor.fetchone()["count"]
    return {
        "total_labours": total_labours,
        "total_farms": total_farms,
        "attendance_records": attendance_records,
        "present_records": present_records,
        "total_payments": float(total_payments),
        "paid_payments": paid_payments,
        "pending_payments": pending_payments,
    }


@app.post("/api/admin/advances")
def add_labour_advance(advance: LabourAdvance):
    if advance.amount < 0:
        raise HTTPException(status_code=400, detail="Advance amount cannot be negative")
    if not advance.email.strip():
        raise HTTPException(status_code=400, detail="Labour is required")
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO labour_advances "
                "(labour_email, amount, advance_date, advance_time, note) "
                "VALUES (%s, %s, %s, %s, %s)",
                (
                    advance.email.strip().lower(),
                    advance.amount,
                    advance.advance_date,
                    advance.advance_time,
                    advance.note.strip(),
                ),
            )
    return {"message": "Labour advance added successfully"}


@app.get("/api/admin/advances")
def list_labour_advances():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT a.id, a.amount, a.advance_date, a.advance_time, a.note, "
                "l.name AS labour_name, l.email AS labour_email "
                "FROM labour_advances a "
                "LEFT JOIN labours l ON l.email = a.labour_email "
                "ORDER BY a.advance_date DESC, a.advance_time DESC, a.id DESC"
            )
            records = cursor.fetchall()
    return [
        {
            **record,
            "amount": float(record["amount"]),
        }
        for record in records
    ]


@app.get("/api/labour/advances")
def labour_advances(email: str):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT amount, advance_date, advance_time, note "
                "FROM labour_advances WHERE labour_email = %s "
                "ORDER BY advance_date DESC, advance_time DESC, id DESC",
                (email.strip().lower(),),
            )
            records = cursor.fetchall()
    return [
        {
            **record,
            "amount": float(record["amount"]),
        }
        for record in records
    ]
