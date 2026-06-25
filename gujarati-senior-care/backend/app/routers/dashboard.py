from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from datetime import date, datetime, timezone, timedelta
from ..database import get_db
from ..models.user import User
from ..models.resident import Resident
from ..models.health import VitalBP, VitalBloodSugar, VitalWeight
from ..models.mood import MoodLog
from ..models.medication import MedicationSchedule, MedicationLog
from ..models.donation import Donation, Donor
from ..models.volunteer import Volunteer, VolunteerSchedule, VolunteerHoursLog
from ..models.activity import ActivityLog
from ..models.game import DailyBrainScore
from ..models.notification import Attendance
from ..auth import get_current_user, require_role

router = APIRouter(prefix="/api/dashboard", tags=["NGO Admin Dashboard"])


@router.get("/overview")
def get_dashboard_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    org_filter = {}
    if current_user.organization_id:
        org_filter["organization_id"] = current_user.organization_id

    total_residents = db.query(Resident).filter_by(**org_filter).count()
    active_residents = db.query(Resident).filter_by(**org_filter, status="active").count()
    total_staff = db.query(User).filter(User.role.in_(["medical_staff", "care_staff"])).count()

    today = date.today()
    today_meds = db.query(MedicationLog).filter(
        func.date(MedicationLog.created_at) == today
    ).count()

    low_mood_today = db.query(MoodLog).filter(
        MoodLog.mood_level <= 2,
        func.date(MoodLog.logged_at) == today,
    ).count()

    return {
        "total_residents": total_residents,
        "active_residents": active_residents,
        "occupancy_rate": round(active_residents / max(total_residents, 1) * 100, 1),
        "total_staff": total_staff,
        "today_medications_administered": today_meds,
        "low_mood_alerts": low_mood_today,
    }


@router.get("/health-analytics")
def get_health_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    recent_bp = db.query(VitalBP).filter(
        VitalBP.recorded_at >= datetime.now(timezone.utc) - timedelta(days=7)
    ).count()
    recent_sugar = db.query(VitalBloodSugar).filter(
        VitalBloodSugar.recorded_at >= datetime.now(timezone.utc) - timedelta(days=7)
    ).count()
    hypertensive = db.query(VitalBP).filter(
        VitalBP.systolic >= 140,
        VitalBP.recorded_at >= datetime.now(timezone.utc) - timedelta(days=30),
    ).count()
    high_sugar = db.query(VitalBloodSugar).filter(
        VitalBloodSugar.glucose_level >= 180,
        VitalBloodSugar.recorded_at >= datetime.now(timezone.utc) - timedelta(days=30),
    ).count()
    return {
        "bp_readings_7d": recent_bp,
        "sugar_readings_7d": recent_sugar,
        "hypertensive_events_30d": hypertensive,
        "high_sugar_events_30d": high_sugar,
    }


@router.get("/resident-analytics")
def get_resident_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    total = db.query(Resident).count()
    genders = db.query(Resident.gender, func.count(Resident.id)).group_by(Resident.gender).all()
    statuses = db.query(Resident.status, func.count(Resident.id)).group_by(Resident.status).all()
    admissions = db.query(
        func.date(Resident.admission_date).label("date"),
        func.count(Resident.id).label("count"),
    ).group_by(func.date(Resident.admission_date)).order_by(desc("date")).limit(30).all()
    return {
        "total": total,
        "by_gender": {g: c for g, c in genders},
        "by_status": {s: c for s, c in statuses},
        "recent_admissions": [{"date": str(a.date), "count": a.count} for a in admissions],
    }


@router.get("/donations")
def get_donation_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    total = db.query(func.sum(Donation.amount)).scalar() or 0
    this_month = db.query(func.sum(Donation.amount)).filter(
        func.extract("month", Donation.donation_date) == date.today().month,
        func.extract("year", Donation.donation_date) == date.today().year,
    ).scalar() or 0
    donor_count = db.query(Donor).count()
    recent = db.query(Donation).order_by(desc(Donation.donation_date)).limit(5).all()
    return {
        "total_received": float(total),
        "this_month": float(this_month),
        "total_donors": donor_count,
        "recent_donations": recent,
    }


@router.get("/volunteers")
def get_volunteer_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    total = db.query(Volunteer).count()
    active = db.query(Volunteer).filter(Volunteer.is_active == True).count()
    hours_this_month = db.query(func.sum(VolunteerHoursLog.hours_logged)).filter(
        func.extract("month", VolunteerHoursLog.date) == date.today().month,
        func.extract("year", VolunteerHoursLog.date) == date.today().year,
    ).scalar() or 0
    return {
        "total_volunteers": total,
        "active_volunteers": active,
        "hours_this_month": float(hours_this_month),
    }


@router.get("/cognitive")
def get_cognitive_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    avg_brain_score = db.query(func.avg(DailyBrainScore.total_score)).scalar() or 0
    today_scores = db.query(DailyBrainScore).filter(
        DailyBrainScore.score_date == date.today()
    ).count()
    return {
        "average_brain_score": round(float(avg_brain_score), 1),
        "today_active_players": today_scores,
    }
