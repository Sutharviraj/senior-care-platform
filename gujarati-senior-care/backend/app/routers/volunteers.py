from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from datetime import date, datetime, timezone
from ..database import get_db
from ..models.volunteer import Volunteer, VolunteerSchedule, VolunteerHoursLog
from ..models.user import User
from ..schemas import VolunteerCreate
from ..auth import get_current_user, require_role

router = APIRouter(prefix="/api/volunteers", tags=["Volunteer Management"])


@router.get("")
def list_volunteers(
    search: Optional[str] = None,
    active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Volunteer)
    if active is not None:
        query = query.filter(Volunteer.is_active == active)
    if search:
        query = query.filter(
            Volunteer.first_name.ilike(f"%{search}%") |
            Volunteer.last_name.ilike(f"%{search}%") |
            Volunteer.email.ilike(f"%{search}%")
        )
    return {"volunteers": query.order_by(Volunteer.first_name).all()}


@router.post("")
def create_volunteer(
    data: VolunteerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin", "volunteer_coordinator")),
):
    volunteer = Volunteer(**data.model_dump(), organization_id=current_user.organization_id)
    db.add(volunteer)
    db.commit()
    db.refresh(volunteer)
    return volunteer


@router.get("/schedules")
def list_schedules(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(VolunteerSchedule)
    if date_from:
        query = query.filter(VolunteerSchedule.scheduled_date >= date_from)
    if date_to:
        query = query.filter(VolunteerSchedule.scheduled_date <= date_to)
    schedules = query.order_by(VolunteerSchedule.scheduled_date).all()
    result = []
    for s in schedules:
        v = db.query(Volunteer).filter(Volunteer.id == s.volunteer_id).first()
        result.append({
            "id": s.id,
            "volunteer_name": f"{v.first_name} {v.last_name}" if v else "",
            "date": str(s.scheduled_date),
            "start": s.start_time,
            "end": s.end_time,
            "activity": s.activity,
            "status": s.status,
        })
    return {"schedules": result}


@router.post("/{volunteer_id}/schedule")
def create_schedule(
    volunteer_id: int, data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    schedule = VolunteerSchedule(volunteer_id=volunteer_id, **data)
    db.add(schedule)
    db.commit()
    return schedule


@router.post("/check-in")
def check_in(volunteer_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    today = date.today()
    schedule = db.query(VolunteerSchedule).filter(
        VolunteerSchedule.volunteer_id == volunteer_id,
        VolunteerSchedule.scheduled_date == today,
    ).first()
    if schedule:
        schedule.checked_in_at = datetime.now(timezone.utc)
        schedule.status = "checked_in"
        db.commit()
    return {"message": "Checked in"}


@router.post("/check-out")
def check_out(volunteer_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    today = date.today()
    schedule = db.query(VolunteerSchedule).filter(
        VolunteerSchedule.volunteer_id == volunteer_id,
        VolunteerSchedule.scheduled_date == today,
    ).first()
    if schedule:
        schedule.checked_out_at = datetime.now(timezone.utc)
        schedule.status = "checked_out"
        if schedule.checked_in_at:
            hours = (datetime.now(timezone.utc) - schedule.checked_in_at).total_seconds() / 3600
            log = VolunteerHoursLog(
                volunteer_id=volunteer_id,
                date=today,
                hours_logged=round(hours, 1),
                activity=schedule.activity,
            )
            db.add(log)
        db.commit()
    return {"message": "Checked out"}


@router.get("/hours-report")
def get_hours_report(
    month: Optional[int] = None,
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from sqlalchemy import extract
    today = date.today()
    month = month or today.month
    year = year or today.year
    logs = db.query(
        VolunteerHoursLog.volunteer_id,
        func.sum(VolunteerHoursLog.hours_logged).label("total_hours"),
    ).filter(
        extract("month", VolunteerHoursLog.date) == month,
        extract("year", VolunteerHoursLog.date) == year,
    ).group_by(VolunteerHoursLog.volunteer_id).all()
    result = []
    for log in logs:
        v = db.query(Volunteer).filter(Volunteer.id == log.volunteer_id).first()
        result.append({
            "volunteer_name": f"{v.first_name} {v.last_name}" if v else "",
            "total_hours": float(log.total_hours),
        })
    return {"report": result, "month": month, "year": year}
