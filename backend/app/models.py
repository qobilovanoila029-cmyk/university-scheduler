from sqlalchemy import String, Integer, Boolean, ForeignKey, Date, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(160))
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(30), default="dispatcher")
    faculty_id: Mapped[int | None] = mapped_column(ForeignKey("faculties.id"), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

class Faculty(Base):
    __tablename__ = "faculties"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160), unique=True)

class Department(Base):
    __tablename__ = "departments"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160))
    faculty_id: Mapped[int] = mapped_column(ForeignKey("faculties.id"))

class StudyGroup(Base):
    __tablename__ = "study_groups"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True)
    course: Mapped[int] = mapped_column(Integer, default=1)
    student_count: Mapped[int] = mapped_column(Integer, default=25)
    faculty_id: Mapped[int] = mapped_column(ForeignKey("faculties.id"))
    shift: Mapped[int] = mapped_column(Integer, default=1)

class Student(Base):
    __tablename__ = "students"

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[str] = mapped_column(
        String(30), unique=True, index=True
    )
    full_name: Mapped[str] = mapped_column(String(160))
    group_id: Mapped[int] = mapped_column(
        ForeignKey("study_groups.id")
    )
    phone: Mapped[str | None] = mapped_column(
        String(30), nullable=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    
class Teacher(Base):
    __tablename__ = "teachers"
    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(160))
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"))
    weekly_limit: Mapped[int] = mapped_column(Integer, default=36)

class TeacherSubject(Base):
    __tablename__ = "teacher_subjects"

    id: Mapped[int] = mapped_column(primary_key=True)

    teacher_id: Mapped[int] = mapped_column(
        ForeignKey("teachers.id")
    )

    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id")
    )

    __table_args__ = (
        UniqueConstraint(
            "teacher_id",
            "subject_id",
            name="uq_teacher_subject"
        ),
    )

class Subject(Base):
    __tablename__ = "subjects"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160))
    code: Mapped[str] = mapped_column(String(40), unique=True)
    weekly_hours: Mapped[int] = mapped_column(Integer, default=2)

class Room(Base):
    __tablename__ = "rooms"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(40), unique=True)
    capacity: Mapped[int] = mapped_column(Integer, default=30)
    room_type: Mapped[str] = mapped_column(String(40), default="lecture")

class Schedule(Base):
    __tablename__ = "schedules"
    __table_args__ = (
        UniqueConstraint(
            "study_group_id",
            "day_of_week",
            "slot",
            "week_type",
            name="uq_group_time"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    study_group_id: Mapped[int] = mapped_column(ForeignKey("study_groups.id"))
    teacher_id: Mapped[int] = mapped_column(ForeignKey("teachers.id"))
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.id"))
    room_id: Mapped[int] = mapped_column(ForeignKey("rooms.id"))
    day_of_week: Mapped[int] = mapped_column(Integer)
    slot: Mapped[int] = mapped_column(Integer)
    lesson_type: Mapped[str] = mapped_column(String(30), default="Ma'ruza")
    semester: Mapped[str] = mapped_column(String(30), default="2026/2027-1")
    week_type: Mapped[str] = mapped_column(String(10), default="both")
