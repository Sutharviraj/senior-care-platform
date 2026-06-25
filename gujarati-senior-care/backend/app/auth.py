from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db
from .models.user import User

pwd_context = CryptContext(schemes=["sha256_crypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = decode_token(token)
    user_id: int = int(payload.get("sub"))
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )
    return user


def require_role(*roles: str):
    def role_checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role {current_user.role} not authorized",
            )
        return current_user

    return role_checker


ROLES = {
    "system_admin": 100,
    "ngo_admin": 80,
    "medical_staff": 60,
    "care_staff": 40,
    "volunteer_coordinator": 50,
    "volunteer": 30,
    "donor": 20,
    "resident": 10,
}

PERMISSIONS = {
    "residents:read": ["system_admin", "ngo_admin", "medical_staff", "care_staff"],
    "residents:write": ["system_admin", "ngo_admin"],
    "residents:medical": ["system_admin", "ngo_admin", "medical_staff"],
    "medication:schedule": ["system_admin", "ngo_admin", "medical_staff"],
    "medication:administer": ["medical_staff", "care_staff"],
    "medication:read": ["system_admin", "ngo_admin", "medical_staff", "care_staff"],
    "health:read": ["system_admin", "ngo_admin", "medical_staff", "care_staff"],
    "health:write": ["medical_staff", "care_staff"],
    "health:write": ["system_admin", "ngo_admin", "medical_staff", "care_staff"],
    "donation:manage": ["system_admin", "ngo_admin"],
    "volunteer:manage": ["system_admin", "ngo_admin", "volunteer_coordinator"],
    "volunteer:read": ["system_admin", "ngo_admin", "volunteer_coordinator", "volunteer"],
    "dashboard:view": ["system_admin", "ngo_admin", "medical_staff"],
    "ai:companion": ["resident"],
    "games:play": ["resident"],
    "mood:log": ["resident"],
    "mood:view": ["system_admin", "ngo_admin", "medical_staff", "care_staff"],
    "face:register": ["system_admin", "ngo_admin"],
    "face:recognize": ["system_admin", "ngo_admin"],
    "reports:export": ["system_admin", "ngo_admin"],
}


def check_permission(user: User, permission: str) -> bool:
    allowed_roles = PERMISSIONS.get(permission, [])
    if not allowed_roles:
        return False
    return user.role in allowed_roles
