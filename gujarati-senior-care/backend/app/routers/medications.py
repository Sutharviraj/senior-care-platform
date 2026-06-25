from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Optional
from datetime import date, datetime, timezone
from ..database import get_db
from ..models.medication import Medication, MedicationSchedule, MedicationLog, MedicineInventory, Supplier
from ..models.user import User
from ..models.resident import Resident
from ..schemas import MedicationScheduleCreate
from ..auth import get_current_user, require_role

router = APIRouter(prefix="/api/medications", tags=["Medication Management"])


@router.get("/catalog")
def list_medications(
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Medication)
    if search:
        query = query.filter(Medication.name.ilike(f"%{search}%"))
    return {"medications": query.all()}


@router.post("/catalog")
def add_medication(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    medication = Medication(**data)
    db.add(medication)
    db.commit()
    db.refresh(medication)
    return medication


@router.get("/schedules")
def list_schedules(
    resident_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(MedicationSchedule).filter(MedicationSchedule.is_active == True)
    if resident_id:
        query = query.filter(MedicationSchedule.resident_id == resident_id)
    schedules = query.all()
    result = []
    for s in schedules:
        med = db.query(Medication).filter(Medication.id == s.medication_id).first()
        res = db.query(Resident).filter(Resident.id == s.resident_id).first()
        result.append({
            "id": s.id,
            "resident_id": s.resident_id,
            "resident_name": f"{res.first_name} {res.last_name}" if res else "",
            "medication_name": med.name if med else "",
            "dosage": s.dosage,
            "frequency": s.frequency,
            "times": s.times,
            "start_date": str(s.start_date) if s.start_date else "",
            "is_active": s.is_active,
            "prescribing_doctor": s.prescribing_doctor,
        })
    return {"schedules": result}


@router.post("/schedules")
def create_schedule(
    data: MedicationScheduleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin", "medical_staff")),
):
    schedule_data = data.model_dump()
    med_id = schedule_data.get("medication_id") or 0
    if med_id == 0 and schedule_data.get("medication_name"):
        existing = db.query(Medication).filter(
            Medication.name.ilike(f"%{schedule_data['medication_name']}%")
        ).first()
        if existing:
            med_id = existing.id
        else:
            new_med = Medication(name=schedule_data["medication_name"])
            db.add(new_med)
            db.commit()
            db.refresh(new_med)
            med_id = new_med.id
    schedule_data["medication_id"] = med_id
    schedule = MedicationSchedule(**schedule_data, created_by=current_user.id)
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.get("/today")
def get_today_medications(
    resident_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    query = db.query(MedicationSchedule).filter(
        MedicationSchedule.is_active == True,
        MedicationSchedule.start_date <= today,
        and_(
            (MedicationSchedule.end_date.is_(None)) | (MedicationSchedule.end_date >= today)
        ),
    )
    if resident_id:
        query = query.filter(MedicationSchedule.resident_id == resident_id)
    if current_user.role == "resident":
        user_resident = db.query(Resident).filter(Resident.id == current_user.id).first()
        if user_resident:
            query = query.filter(MedicationSchedule.resident_id == user_resident.id)
    schedules = query.all()
    result = []
    for s in schedules:
        med = db.query(Medication).filter(Medication.id == s.medication_id).first()
        logged = db.query(MedicationLog).filter(
            MedicationLog.schedule_id == s.id,
            MedicationLog.created_at >= datetime.now(timezone.utc).replace(hour=0, minute=0, second=0),
        ).first()
        res = db.query(Resident).filter(Resident.id == s.resident_id).first()
        result.append({
            "id": s.id,
            "schedule_id": s.id,
            "resident_name": f"{res.first_name} {res.last_name}" if res else "",
            "resident_id": s.resident_id,
            "medication": med.name if med else "",
            "dosage": s.dosage,
            "times": s.times,
            "instructions": s.instructions,
            "status": logged.status if logged else "pending",
            "administered_at": str(logged.administered_at) if logged else None,
        })
    return {"medications": result}


@router.post("/administer")
def administer_medication(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("medical_staff", "care_staff")),
):
    log = MedicationLog(
        schedule_id=data["schedule_id"],
        resident_id=data["resident_id"],
        administered_by=current_user.id,
        status=data.get("status", "administered"),
        actual_dosage=data.get("actual_dosage"),
        notes=data.get("notes"),
        administered_at=datetime.now(timezone.utc),
        scheduled_time=data.get("scheduled_time", ""),
    )
    db.add(log)
    db.commit()
    return {"message": "Medication administered", "id": log.id}


@router.get("/missed")
def get_missed_doses(
    resident_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    query = db.query(MedicationSchedule).filter(
        MedicationSchedule.is_active == True,
        MedicationSchedule.start_date <= today,
    )
    if resident_id:
        query = query.filter(MedicationSchedule.resident_id == resident_id)
    schedules = query.all()
    missed = []
    for s in schedules:
        log_today = db.query(MedicationLog).filter(
            MedicationLog.schedule_id == s.id,
            MedicationLog.created_at >= datetime.now(timezone.utc).replace(hour=0, minute=0, second=0),
        ).first()
        if not log_today:
            res = db.query(Resident).filter(Resident.id == s.resident_id).first()
            med = db.query(Medication).filter(Medication.id == s.medication_id).first()
            missed.append({
                "schedule_id": s.id,
                "resident_name": f"{res.first_name} {res.last_name}" if res else "",
                "medication": med.name if med else "",
                "dosage": s.dosage,
                "scheduled_times": s.times,
            })
    return {"missed_doses": missed}


@router.get("/inventory")
def get_inventory(
    low_stock: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(MedicineInventory)
    if low_stock:
        query = query.filter(MedicineInventory.quantity <= MedicineInventory.reorder_level)
    items = query.all()
    result = []
    for item in items:
        med = db.query(Medication).filter(Medication.id == item.medication_id).first()
        result.append({
            "id": item.id,
            "medication": med.name if med else "",
            "batch": item.batch_number,
            "quantity": item.quantity,
            "unit": item.unit,
            "reorder_level": item.reorder_level,
            "expiry_date": str(item.expiry_date) if item.expiry_date else "",
        })
    return {"inventory": result}


@router.get("/suppliers")
def list_suppliers(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {"suppliers": db.query(Supplier).all()}
