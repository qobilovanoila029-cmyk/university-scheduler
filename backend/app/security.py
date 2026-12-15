from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db
from . import models

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer = HTTPBearer()
def hash_password(password: str) -> str: return pwd.hash(password)
def verify_password(password: str, hashed: str) -> bool: return pwd.verify(password, hashed)
def create_token(user: models.User):
    exp = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_minutes)
    return jwt.encode({"sub": str(user.id), "role": user.role, "exp": exp}, settings.secret_key, algorithm="HS256")
def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)):
    error = HTTPException(status_code=401, detail="Kirish muddati tugagan yoki token noto‘g‘ri")
    token = credentials.credentials
    try: uid = jwt.decode(token, settings.secret_key, algorithms=["HS256"]).get("sub")
    except JWTError: raise error
    user = db.get(models.User, int(uid)) if uid else None
    if not user or not user.is_active: raise error
    return user
def require_admin(user=Depends(current_user)):
    allowed_roles = ("super_admin", "admin", "dean", "dispatcher")

    if user.role not in allowed_roles:
        raise HTTPException(status_code=403, detail="Ruxsat yo‘q")

    return user