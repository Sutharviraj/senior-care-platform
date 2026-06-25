from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import Optional
from datetime import date, datetime, timezone, timedelta
from ..database import get_db
from ..models.activity import Activity, ActivitySchedule, ActivityLog, WaterIntake
from ..models.user import User
from ..schemas import ActivityScheduleCreate
from ..auth import get_current_user

router = APIRouter(prefix="/api/activities", tags=["Activity Planner"])


@router.get("")
def list_activities(
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Activity)
    if category:
        query = query.filter(Activity.category == category)
    return {"activities": query.all()}


@router.post("")
def create_activity(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    activity = Activity(**data, organization_id=current_user.organization_id)
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity


@router.get("/schedules")
def list_schedules(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    resident_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(ActivitySchedule).filter(ActivitySchedule.is_active == True)
    if resident_id:
        query = query.filter(
            (ActivitySchedule.assigned_to_resident == resident_id) |
            (ActivitySchedule.assigned_group.is_(None))
        )
    today = str(date.today())
    date_from = date_from or today
    date_to = date_to or today
    query = query.filter(
        ActivitySchedule.scheduled_date >= date_from,
        ActivitySchedule.scheduled_date <= date_to,
    )
    schedules = query.order_by(ActivitySchedule.scheduled_date, ActivitySchedule.scheduled_time).all()
    result = []
    for s in schedules:
        activity = db.query(Activity).filter(Activity.id == s.activity_id).first()
        result.append({
            "id": s.id,
            "title": s.title or (activity.name if activity else ""),
            "title_gujarati": activity.name_gujarati if activity else "",
            "category": activity.category if activity else "",
            "scheduled_date": str(s.scheduled_date),
            "scheduled_time": s.scheduled_time,
            "location": s.location,
            "activity_id": s.activity_id,
        })
    return {"schedules": result}


@router.post("/schedules")
def create_schedule(
    data: ActivityScheduleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    schedule = ActivitySchedule(**data.model_dump(), created_by=current_user.id)
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.post("/log")
def log_activity(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    log = ActivityLog(
        schedule_id=data["schedule_id"],
        resident_id=data.get("resident_id"),
        status=data.get("status", "completed"),
        completion_pct=data.get("completion_pct", 100),
        feedback=data.get("feedback"),
        logged_by=current_user.id,
    )
    db.add(log)
    db.commit()
    return {"message": "Activity logged", "id": log.id}


@router.get("/report")
def get_activity_report(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = str(date.today())
    date_from = date_from or today
    date_to = date_to or today
    stats = db.query(
        ActivityLog.status,
        func.count(ActivityLog.id).label("count"),
    ).filter(
        ActivityLog.logged_at >= date_from,
        ActivityLog.logged_at <= f"{date_to} 23:59:59",
    ).group_by(ActivityLog.status).all()
    total = sum(s.count for s in stats)
    return {
        "stats": {s.status: {"count": s.count, "pct": round(s.count/total*100, 1) if total else 0} for s in stats},
        "total": total,
        "date_from": date_from,
        "date_to": date_to,
    }


@router.get("/today-plan/{resident_id}")
def get_today_plan(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = str(date.today())
    schedules = db.query(ActivitySchedule).filter(
        ActivitySchedule.scheduled_date == today,
        ActivitySchedule.is_active == True,
    ).order_by(ActivitySchedule.scheduled_time).all()
    result = []
    for s in schedules:
        activity = db.query(Activity).filter(Activity.id == s.activity_id).first()
        logged = db.query(ActivityLog).filter(
            ActivityLog.schedule_id == s.id,
            ActivityLog.resident_id == resident_id,
        ).first()
        result.append({
            "id": s.id,
            "title": s.title or (activity.name if activity else ""),
            "title_gujarati": activity.name_gujarati if activity else "",
            "time": s.scheduled_time,
            "category": activity.category if activity else "",
            "completed": logged.status if logged else "pending",
        })
    water_today = db.query(func.sum(WaterIntake.amount_ml)).filter(
        WaterIntake.resident_id == resident_id,
        func.date(WaterIntake.recorded_at) == today,
    ).scalar() or 0
    return {"plan": result, "water_intake_ml": water_today}


@router.post("/water-intake")
def log_water_intake(
    resident_id: int, amount_ml: int = 200,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intake = WaterIntake(resident_id=resident_id, amount_ml=amount_ml, recorded_by=current_user.id)
    db.add(intake)
    db.commit()
    return {"message": "Water intake recorded"}
