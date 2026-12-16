from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from .database import Base, engine, get_db, SessionLocal
from . import models, schemas
from .security import verify_password, hash_password, create_token, current_user, require_admin

app = FastAPI(title="Universitet dars jadvalini boshqarish tizimi", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://university-scheduler-frontend-lspm.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

@app.on_event("startup")
def seed_admin():
    db = SessionLocal()
    try:
        admin_user = db.scalar(
            select(models.User).where(models.User.username == "admin")
        )

        if not admin_user:
            admin_user = models.User(
                username="admin",
                full_name="Tizim administratori",
                password_hash=hash_password("Admin123!"),
                role="super_admin"
            )
            db.add(admin_user)
        else:
            admin_user.role = "super_admin"

        db.commit()
    finally:
        db.close()

@app.get("/api/health")
def health(): return {"status":"ok"}

@app.post("/api/auth/login")
def login(data: schemas.Login, db: Session=Depends(get_db)):
    user=db.scalar(select(models.User).where(models.User.username==data.username))
    if not user or not verify_password(data.password,user.password_hash): raise HTTPException(401,"Login yoki parol noto‘g‘ri")
    return {"access_token":create_token(user),"token_type":"bearer","user":schemas.UserOut.model_validate(user)}
@app.get("/api/auth/me", response_model=schemas.UserOut)
def me(user=Depends(current_user)): return user
def require_super_admin(user=Depends(current_user)):
    if user.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Faqat bosh administrator uchun ruxsat etilgan"
        )
    return user
RESOURCES={
 "faculties":(models.Faculty,schemas.FacultyIn),
 "departments":(models.Department,schemas.DepartmentIn),
 "groups":(models.StudyGroup,schemas.GroupIn),
 "teachers":(models.Teacher,schemas.TeacherIn),
 "subjects":(models.Subject,schemas.SubjectIn),
 "rooms":(models.Room,schemas.RoomIn),
 "students":(models.Student,schemas.StudentIn),
}
@app.get("/api/users", response_model=list[schemas.UserAdminOut])
def get_users(
    db: Session = Depends(get_db),
    user=Depends(require_super_admin)
):
    return db.scalars(
        select(models.User).order_by(models.User.id)
    ).all()


@app.post("/api/users", response_model=schemas.UserAdminOut)
@app.post("/api/users", response_model=schemas.UserAdminOut)
def create_user(
    data: schemas.UserCreate,
    db: Session = Depends(get_db),
    user=Depends(require_super_admin)
):
    allowed_roles = ("admin", "dean", "dispatcher", "student")

    if data.role not in allowed_roles:
        raise HTTPException(400, "Noto‘g‘ri foydalanuvchi roli")

    if db.scalar(select(models.User).where(
        models.User.username == data.username
    )):
        raise HTTPException(400, "Bu login allaqachon mavjud")

    new_user = models.User(
        username=data.username,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role=data.role,
        faculty_id=data.faculty_id
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, "Foydalanuvchini yaratishda xatolik")

    return new_user


@app.put("/api/users/{user_id}", response_model=schemas.UserAdminOut)
def update_user(
    user_id: int,
    data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_super_admin)
):
    target = db.get(models.User, user_id)

    if not target:
        raise HTTPException(404, "Foydalanuvchi topilmadi")

    if target.id == user.id:
        raise HTTPException(400, "O‘z hisobingizni bu oynadan tahrirlay olmaysiz")

    changes = data.model_dump(exclude_unset=True)

    if "role" in changes:
        if changes["role"] not in ("admin", "dean", "dispatcher", "student"):
            raise HTTPException(400, "Noto‘g‘ri foydalanuvchi roli")

    if "password" in changes:
        target.password_hash = hash_password(changes.pop("password"))

    for key, value in changes.items():
        setattr(target, key, value)

    db.commit()
    db.refresh(target)

    return target
@app.get("/api/manage/{resource}")
def list_resource(resource: str, db: Session=Depends(get_db), user=Depends(current_user)):
    if resource not in RESOURCES: raise HTTPException(404,"Bo‘lim topilmadi")
    model,_=RESOURCES[resource]
    return db.scalars(select(model).order_by(model.id)).all()
@app.post("/api/manage/{resource}")
def create_resource(resource: str, payload: dict, db: Session=Depends(get_db), user=Depends(require_admin)):
    if resource not in RESOURCES: raise HTTPException(404,"Bo‘lim topilmadi")
    model,schema=RESOURCES[resource]
    try: item=model(**schema.model_validate(payload).model_dump()); db.add(item); db.commit(); db.refresh(item); return item
    except (ValueError,TypeError) as e: db.rollback(); raise HTTPException(422,str(e))
    except IntegrityError: db.rollback(); raise HTTPException(409,"Ma’lumot takrorlangan yoki bog‘liq yozuv mavjud emas")
@app.delete("/api/manage/{resource}/{item_id}")
@app.get("/api/teacher-subjects")
def get_teacher_subjects(
    db: Session = Depends(get_db),
    user=Depends(require_admin)
):
    items = db.execute(
        select(models.TeacherSubject, models.Teacher, models.Subject)
        .join(models.Teacher, models.TeacherSubject.teacher_id == models.Teacher.id)
        .join(models.Subject, models.TeacherSubject.subject_id == models.Subject.id)
    ).all()

    return [
        {
            "id": item.id,
            "teacher_id": teacher.id,
            "teacher_name": teacher.full_name,
            "subject_id": subject.id,
            "subject_name": subject.name
        }
        for item, teacher, subject in items
    ]
@app.post("/api/teacher-subjects")
def assign_teacher_subject(
    payload: dict,
    db: Session = Depends(get_db),
    user=Depends(require_admin)
):
    teacher_id = payload.get("teacher_id")
    subject_id = payload.get("subject_id")

    teacher = db.get(models.Teacher, teacher_id)
    subject = db.get(models.Subject, subject_id)

    if not teacher or not subject:
        raise HTTPException(404, "O‘qituvchi yoki fan topilmadi")

    existing = db.scalar(
        select(models.TeacherSubject).where(
            models.TeacherSubject.teacher_id == teacher_id,
            models.TeacherSubject.subject_id == subject_id
        )
    )

    if existing:
        raise HTTPException(409, "Bu fan o‘qituvchiga avval biriktirilgan")

    item = models.TeacherSubject(
        teacher_id=teacher_id,
        subject_id=subject_id
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return {"id": item.id, "message": "Fan o‘qituvchiga biriktirildi"}
def delete_resource(resource: str,item_id: int,db: Session=Depends(get_db),user=Depends(require_admin)):
    if resource not in RESOURCES: raise HTTPException(404,"Bo‘lim topilmadi")
    item=db.get(RESOURCES[resource][0],item_id)
    if not item: raise HTTPException(404,"Yozuv topilmadi")
    db.delete(item)
    try: db.commit(); return {"deleted":True}
    except IntegrityError: db.rollback(); raise HTTPException(409,"Bu yozuv boshqa ma’lumotlarda ishlatilmoqda")

@app.get("/api/schedules")
def schedules(semester: str="2026/2027-1", db: Session=Depends(get_db), user=Depends(current_user)):
    rows=db.scalars(select(models.Schedule).where(models.Schedule.semester==semester).order_by(models.Schedule.day_of_week,models.Schedule.slot)).all()
    out=[]
    for s in rows:
        out.append({"id":s.id,"study_group_id":s.study_group_id,"group":db.get(models.StudyGroup,s.study_group_id).name,"teacher_id":s.teacher_id,"teacher":db.get(models.Teacher,s.teacher_id).full_name,"subject_id":s.subject_id,"subject":db.get(models.Subject,s.subject_id).name,"room_id":s.room_id,"room":db.get(models.Room,s.room_id).name,"day_of_week":s.day_of_week,"slot":s.slot,"lesson_type":s.lesson_type,"semester":s.semester})
    return out

def conflicts(db, data, exclude_id=None):
    group = db.get(models.StudyGroup, data.study_group_id)
    room = db.get(models.Room, data.room_id)

    if not group or not room or not db.get(models.Teacher, data.teacher_id) or not db.get(models.Subject, data.subject_id):
        return "Tanlangan ma’lumotlardan biri topilmadi"

    if room.capacity < group.student_count:
        return f"Auditoriya sig‘imi yetarli emas ({room.capacity}/{group.student_count})"

    q = select(models.Schedule).where(
        models.Schedule.day_of_week == data.day_of_week,
        models.Schedule.slot == data.slot,
        models.Schedule.semester == data.semester
    )

    if exclude_id:
        q = q.where(models.Schedule.id != exclude_id)

    existing = db.scalars(q).all()

    for s in existing:
        old_group = db.get(models.StudyGroup, s.study_group_id)

        if not old_group:
            continue

        same_shift = old_group.shift == group.shift
        same_week = (
            s.week_type == "both"
            or data.week_type == "both"
            or s.week_type == data.week_type
        )

        if same_shift and same_week:
            if s.study_group_id == data.study_group_id:
                return "Guruh bu vaqtda boshqa darsga ega"

            if s.teacher_id == data.teacher_id:
                return "O‘qituvchi bu vaqtda boshqa darsda band"

            if s.room_id == data.room_id:
                return "Auditoriya bu vaqtda band"

    return None

@app.post("/api/schedules")
def create_schedule(data: schemas.ScheduleIn,db: Session=Depends(get_db),user=Depends(require_admin)):
    issue=conflicts(db,data)
    if issue: raise HTTPException(409,issue)
    item=models.Schedule(**data.model_dump()); db.add(item)
    try: db.commit(); db.refresh(item); return {"id":item.id,"created":True}
    except IntegrityError: db.rollback(); raise HTTPException(409,"Jadvalda ziddiyat mavjud")
@app.delete("/api/schedules/{item_id}")
def delete_schedule(item_id:int,db:Session=Depends(get_db),user=Depends(require_admin)):
    item=db.get(models.Schedule,item_id)
    if not item: raise HTTPException(404,"Dars topilmadi")
    db.delete(item); db.commit(); return {"deleted":True}

@app.get("/api/dashboard")
def dashboard(db:Session=Depends(get_db),user=Depends(current_user)):
    return {"faculties":db.scalar(select(func.count()).select_from(models.Faculty)),"groups":db.scalar(select(func.count()).select_from(models.StudyGroup)),"teachers":db.scalar(select(func.count()).select_from(models.Teacher)),"rooms":db.scalar(select(func.count()).select_from(models.Room)),"lessons":db.scalar(select(func.count()).select_from(models.Schedule))}

@app.post("/api/schedules/auto-generate")
def auto_generate(
    data: schemas.AutoGenerateIn,
    db: Session = Depends(get_db),
    user=Depends(require_admin)
):
    """Darslarni haftaning kunlariga navbat bilan taqsimlaydi."""

    groups = db.scalars(
        select(models.StudyGroup).order_by(models.StudyGroup.id)
    ).all()

    teachers = db.scalars(
        select(models.Teacher).order_by(models.Teacher.id)
    ).all()

    subjects = db.scalars(
        select(models.Subject).order_by(models.Subject.id)
    ).all()

    rooms = db.scalars(
        select(models.Room).order_by(models.Room.capacity)
    ).all()

    if not groups or not teachers or not subjects or not rooms:
        raise HTTPException(
            400,
            "Avval guruh, o‘qituvchi, fan va auditoriyalarni kiriting"
        )

    placed = 0
    failed = []

    # Kunlar bo‘yicha navbatni saqlash
    day_offset = 0

    for group in groups:
        for subject in subjects:

            # Haftalik soatni juft para ko‘rinishida hisoblash
            occurrences = max(1, (subject.weekly_hours + 1) // 2)

            for occurrence in range(occurrences):
                done = False

                # Har safar keyingi kundan boshlash
                for day_step in range(5):
                    day = (day_offset + day_step) % 5

                    if done:
                        break

                    for slot in range(1, 7):
                        if done:
                            break

                        for teacher in teachers:
                            room = next(
                                (
                                    r for r in rooms
                                    if r.capacity >= group.student_count
                                ),
                                None
                            )

                            if not room:
                                break

                            candidate = schemas.ScheduleIn(
                                study_group_id=group.id,
                                teacher_id=teacher.id,
                                subject_id=subject.id,
                                room_id=room.id,
                                day_of_week=day,
                                slot=slot,
                                semester=data.semester,
                                week_type="both"
                            )

                            if not conflicts(db, candidate):
                                db.add(
                                    models.Schedule(**candidate.model_dump())
                                )
                                db.flush()
                                placed += 1
                                done = True
                                day_offset = (day + 1) % 5
                                break

                if not done:
                    failed.append(
                        f"{group.name}: {subject.name}"
                    )

    db.commit()

    return {
        "placed": placed,
        "unplaced": failed,
        "message": (
            f"{placed} ta dars joylashtirildi. "
            f"{len(failed)} ta dars uchun bo‘sh vaqt topilmadi."
        )
    }
