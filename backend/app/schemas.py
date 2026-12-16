from pydantic import BaseModel, ConfigDict, Field
from typing import Optional

class Login(BaseModel):
    username: str
    password: str
class UserOut(BaseModel):
    id: int
    username: str
    full_name: str
    role: str
    model_config = ConfigDict(from_attributes=True)
class UserCreate(BaseModel):
    username: str
    full_name: str
    password: str = Field(min_length=6)
    role: str
    faculty_id: Optional[int] = None


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    password: Optional[str] = Field(default=None, min_length=6)
    role: Optional[str] = None
    faculty_id: Optional[int] = None
    is_active: Optional[bool] = None


class UserAdminOut(BaseModel):
    id: int
    username: str
    full_name: str
    role: str
    faculty_id: Optional[int] = None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)
class FacultyIn(BaseModel): name: str
class DepartmentIn(BaseModel): name: str; faculty_id: int
class GroupIn(BaseModel):
    name: str
    course: int = 1
    student_count: int = 25
    faculty_id: int
    shift: int = Field(default=1, ge=1, le=2)
class TeacherIn(BaseModel): full_name: str; department_id: int; weekly_limit: int = 36
class SubjectIn(BaseModel): name: str; code: str; weekly_hours: int = 2
class RoomIn(BaseModel): name: str; capacity: int = 30; room_type: str = "lecture"
class ScheduleIn(BaseModel):
    study_group_id: int
    teacher_id: int
    subject_id: int
    room_id: int
    day_of_week: int = Field(ge=0, le=5)
    slot: int = Field(ge=1, le=6)
    week_type: str = "both"
    lesson_type: str = "Ma'ruza"
    semester: str = "2026/2027-1"
class AutoGenerateIn(BaseModel): semester: str = "2026/2027-1"
class StudentIn(BaseModel):
    student_id: str
    full_name: str
    group_id: int
    phone: Optional[str] = None
    is_active: bool = True


class StudentOut(BaseModel):
    id: int
    student_id: str
    full_name: str
    group_id: int
    phone: Optional[str] = None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)