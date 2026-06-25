from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional
from datetime import date, datetime, timezone, timedelta
from ..database import get_db
from ..models.health import VitalBP, VitalBloodSugar, VitalWeight, VitalOxygen, VitalTemperature, DoctorVisit
from ..models.user import User
from ..schemas import VitalsBP, VitalsSugar, VitalsWeight, VitalsOxygen
from ..auth import get_current_user

router = APIRouter(prefix="/api/health", tags=["Health Monitoring"])


@router.post("/bp")
def record_bp(
    resident_id: int, data: VitalsBP,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bp = VitalBP(resident_id=resident_id, recorded_by=current_user.id, **data.model_dump())
    db.add(bp)
    db.commit()
    return {"message": "BP recorded", "id": bp.id}


@router.get("/bp/{resident_id}")
def get_bp_history(
    resident_id: int,
    days: Optional[int] = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    readings = db.query(VitalBP).filter(
        VitalBP.resident_id == resident_id,
        VitalBP.recorded_at >= since,
    ).order_by(VitalBP.recorded_at.asc()).all()
    return {"readings": readings}


@router.post("/sugar")
def record_sugar(
    resident_id: int, data: VitalsSugar,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sugar = VitalBloodSugar(resident_id=resident_id, recorded_by=current_user.id, **data.model_dump())
    db.add(sugar)
    db.commit()
    return {"message": "Sugar recorded", "id": sugar.id}


@router.get("/sugar/{resident_id}")
def get_sugar_history(
    resident_id: int, days: Optional[int] = 30,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    readings = db.query(VitalBloodSugar).filter(
        VitalBloodSugar.resident_id == resident_id,
        VitalBloodSugar.recorded_at >= since,
    ).order_by(VitalBloodSugar.recorded_at.asc()).all()
    return {"readings": readings}


@router.post("/weight")
def record_weight(
    resident_id: int, data: VitalsWeight,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bmi = None
    if data.height_cm and data.weight_kg:
        height_m = data.height_cm / 100
        bmi = round(data.weight_kg / (height_m * height_m), 1)
    weight = VitalWeight(
        resident_id=resident_id, recorded_by=current_user.id,
        bmi=bmi, **data.model_dump()
    )
    db.add(weight)
    db.commit()
    return {"message": "Weight recorded", "bmi": bmi}


@router.get("/weight/{resident_id}")
def get_weight_history(
    resident_id: int, days: Optional[int] = 90,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    readings = db.query(VitalWeight).filter(
        VitalWeight.resident_id == resident_id,
        VitalWeight.recorded_at >= since,
    ).order_by(VitalWeight.recorded_at.asc()).all()
    return {"readings": readings}


@router.post("/oxygen")
def record_oxygen(
    resident_id: int, data: VitalsOxygen,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    ox = VitalOxygen(resident_id=resident_id, recorded_by=current_user.id, **data.model_dump())
    db.add(ox)
    db.commit()
    return {"message": "Oxygen level recorded"}


@router.get("/oxygen/{resident_id}")
def get_oxygen_history(
    resident_id: int, days: Optional[int] = 30,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    readings = db.query(VitalOxygen).filter(
        VitalOxygen.resident_id == resident_id,
        VitalOxygen.recorded_at >= since,
    ).order_by(VitalOxygen.recorded_at.asc()).all()
    return {"readings": readings}


@router.get("/summary/{resident_id}")
def get_health_summary(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    latest_bp = db.query(VitalBP).filter(
        VitalBP.resident_id == resident_id
    ).order_by(desc(VitalBP.recorded_at)).first()
    latest_sugar = db.query(VitalBloodSugar).filter(
        VitalBloodSugar.resident_id == resident_id
    ).order_by(desc(VitalBloodSugar.recorded_at)).first()
    latest_weight = db.query(VitalWeight).filter(
        VitalWeight.resident_id == resident_id
    ).order_by(desc(VitalWeight.recorded_at)).first()
    latest_oxygen = db.query(VitalOxygen).filter(
        VitalOxygen.resident_id == resident_id
    ).order_by(desc(VitalOxygen.recorded_at)).first()
    return {
        "bp": latest_bp,
        "sugar": latest_sugar,
        "weight": latest_weight,
        "oxygen": latest_oxygen,
    }


@router.get("/doctor-visits/{resident_id}")
def get_doctor_visits(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    visits = db.query(DoctorVisit).filter(
        DoctorVisit.resident_id == resident_id
    ).order_by(desc(DoctorVisit.visit_date)).all()
    return {"visits": visits}


@router.post("/doctor-visits")
def create_doctor_visit(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    visit = DoctorVisit(**data, created_by=current_user.id)
    db.add(visit)
    db.commit()
    return visit
