from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional
from ..database import get_db
from ..models.resident import Resident, MedicalCondition, Allergy, Room, Bed
from ..models.user import User
from ..schemas import ResidentCreate, ResidentResponse
from ..auth import get_current_user, require_role, hash_password
import math

router = APIRouter(prefix="/api/residents", tags=["Resident Management"])


@router.get("")
def list_residents(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Resident)
    if current_user.organization_id:
        query = query.filter(Resident.organization_id == current_user.organization_id)
    if status:
        query = query.filter(Resident.status == status)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Resident.first_name.ilike(search_term),
                Resident.last_name.ilike(search_term),
                Resident.unique_id.ilike(search_term),
                Resident.phone.ilike(search_term),
            )
        )
    total = query.count()
    items = query.order_by(Resident.created_at.desc()).offset((page - 1) * size).limit(size).all()
    return {
        "items": [ResidentResponse.model_validate(r) for r in items],
        "total": total,
        "page": page,
        "size": size,
        "total_pages": math.ceil(total / size),
    }


@router.post("")
def create_resident(
    data: ResidentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    last = db.query(Resident).order_by(Resident.id.desc()).first()
    next_id = (last.id + 1) if last else 1
    resident = Resident(
        unique_id=f"RES-{next_id:04d}",
        organization_id=current_user.organization_id or data.organization_id,
        created_by=current_user.id,
        **data.model_dump(exclude={"organization_id"}),
    )
    db.add(resident)
    db.commit()
    db.refresh(resident)

    import random
    import string
    email = f"resident_{resident.id}@seniorcare.local"
    temp_pass = ''.join(random.choices(string.ascii_letters + string.digits, k=6))
    existing_user = db.query(User).filter(User.email == email).first()
    if not existing_user:
        db_user = User(
            organization_id=current_user.organization_id,
            email=email,
            password_hash=hash_password(temp_pass),
            full_name=f"{resident.first_name} {resident.last_name}",
            role="resident",
            resident_pin=''.join(random.choices(string.digits, k=4)),
            resident_id=resident.id,
            is_active=True,
            preferred_language="gu",
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        temp_pass = "existing account"
        existing_user.resident_id = resident.id
        db.commit()

    return {
        **ResidentResponse.model_validate(resident).model_dump(),
        "login_email": email,
        "login_password": temp_pass,
    }


@router.get("/{resident_id}", response_model=ResidentResponse)
def get_resident(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resident = db.query(Resident).filter(Resident.id == resident_id).first()
    if not resident:
        raise HTTPException(status_code=404, detail="Resident not found")
    return resident


@router.put("/{resident_id}")
def update_resident(
    resident_id: int,
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    resident = db.query(Resident).filter(Resident.id == resident_id).first()
    if not resident:
        raise HTTPException(status_code=404, detail="Resident not found")
    for key, value in data.items():
        if hasattr(resident, key) and value is not None:
            setattr(resident, key, value)
    db.commit()
    return ResidentResponse.model_validate(resident)


@router.delete("/{resident_id}")
def delete_resident(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    resident = db.query(Resident).filter(Resident.id == resident_id).first()
    if not resident:
        raise HTTPException(status_code=404, detail="Resident not found")
    from ..models.medication import MedicationSchedule
    from ..models.game import QuizAttempt, MemoryGameAttempt, DailyBrainScore
    from ..models.mood import MoodLog
    from ..models.ai_conversation import AIConversation
    from ..models.face import FaceEmbedding, FaceRecognitionLog, EmotionRecognitionLog
    for model in [MedicationSchedule, QuizAttempt, MemoryGameAttempt, DailyBrainScore,
                   MoodLog, AIConversation, FaceEmbedding, FaceRecognitionLog,
                   EmotionRecognitionLog, MedicalCondition, Allergy]:
        db.query(model).filter(model.resident_id == resident_id).delete()
    db.delete(resident)
    db.commit()
    return {"message": "Resident deleted successfully"}


@router.get("/{resident_id}/medical-history")
def get_medical_history(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conditions = db.query(MedicalCondition).filter(MedicalCondition.resident_id == resident_id).all()
    allergies = db.query(Allergy).filter(Allergy.resident_id == resident_id).all()
    return {"conditions": conditions, "allergies": allergies}


@router.post("/{resident_id}/conditions")
def add_condition(
    resident_id: int, data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    condition = MedicalCondition(resident_id=resident_id, **data)
    db.add(condition)
    db.commit()
    return condition


@router.post("/{resident_id}/allergies")
def add_allergy(
    resident_id: int, data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allergy = Allergy(resident_id=resident_id, **data)
    db.add(allergy)
    db.commit()
    return allergy


@router.get("/{resident_id}/notes")
def get_staff_notes(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from ..models.notification import StaffNote
    notes = db.query(StaffNote).filter(
        StaffNote.resident_id == resident_id
    ).order_by(StaffNote.created_at.desc()).all()
    return {"notes": notes}


@router.get("/rooms/list")
def list_rooms(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rooms = db.query(Room).all()
    return {"rooms": rooms}


@router.get("/beds/list")
def list_beds(
    room_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Bed)
    if room_id:
        query = query.filter(Bed.room_id == room_id)
    return {"beds": query.all()}
