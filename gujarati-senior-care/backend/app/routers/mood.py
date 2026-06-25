from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from datetime import date, datetime, timezone, timedelta
from ..database import get_db
from ..models.mood import MoodLog, BehavioralPattern
from ..models.user import User
from ..models.resident import Resident
from ..schemas import MoodLogCreate
from ..auth import get_current_user

router = APIRouter(prefix="/api/mood", tags=["Mood Tracking"])


@router.post("/log")
def log_mood(
    data: MoodLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.mood_level < 1 or data.mood_level > 5:
        raise HTTPException(status_code=400, detail="Mood level must be 1-5")
    mood = MoodLog(**data.model_dump())
    db.add(mood)
    db.commit()
    check_mood_decline(db, data.resident_id)
    return {"message": "Mood logged", "id": mood.id}


@router.get("/history/{resident_id}")
def get_mood_history(
    resident_id: int,
    days: Optional[int] = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    moods = db.query(MoodLog).filter(
        MoodLog.resident_id == resident_id,
        MoodLog.logged_at >= since,
    ).order_by(MoodLog.logged_at.desc()).all()
    return {"moods": moods}


@router.get("/trends/{resident_id}")
def get_mood_trends(
    resident_id: int,
    days: Optional[int] = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    stats = db.query(
        func.date(MoodLog.logged_at).label("date"),
        func.avg(MoodLog.mood_level).label("avg_mood"),
        func.count(MoodLog.id).label("count"),
    ).filter(
        MoodLog.resident_id == resident_id,
        MoodLog.logged_at >= since,
    ).group_by(func.date(MoodLog.logged_at)).order_by("date").all()
    avg = db.query(func.avg(MoodLog.mood_level)).filter(
        MoodLog.resident_id == resident_id,
        MoodLog.logged_at >= since,
    ).scalar()
    return {"daily": stats, "overall_average": round(float(avg), 2) if avg else 0}


@router.get("/calendar/{resident_id}")
def get_mood_calendar(
    resident_id: int,
    month: Optional[int] = None,
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    month = month or today.month
    year = year or today.year
    moods = db.query(
        func.date(MoodLog.logged_at).label("date"),
        func.avg(MoodLog.mood_level).label("avg_mood"),
    ).filter(
        MoodLog.resident_id == resident_id,
        func.extract("month", MoodLog.logged_at) == month,
        func.extract("year", MoodLog.logged_at) == year,
    ).group_by(func.date(MoodLog.logged_at)).all()
    return {"calendar": moods, "month": month, "year": year}


@router.get("/wellness-report/{resident_id}")
def get_wellness_report(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    recent_moods = db.query(MoodLog).filter(
        MoodLog.resident_id == resident_id,
        MoodLog.logged_at >= datetime.now(timezone.utc) - timedelta(days=7),
    ).all()
    avg_mood = sum(m.mood_level for m in recent_moods) / max(len(recent_moods), 1)
    low_moods = [m for m in recent_moods if m.mood_level <= 2]
    patterns = db.query(BehavioralPattern).filter(
        BehavioralPattern.resident_id == resident_id,
        BehavioralPattern.is_active == True,
    ).all()
    return {
        "average_mood_7d": round(avg_mood, 2),
        "total_logs_7d": len(recent_moods),
        "low_mood_count": len(low_moods),
        "active_patterns": patterns,
        "assessment": "Good" if avg_mood >= 3.5 else "Needs Attention" if avg_mood >= 2.5 else "Critical",
    }


@router.get("/group-analytics")
def get_group_mood_analytics(
    days: Optional[int] = 7,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    stats = db.query(
        MoodLog.mood_level,
        func.count(MoodLog.id).label("count"),
    ).filter(
        MoodLog.logged_at >= since,
    ).group_by(MoodLog.mood_level).all()
    total = sum(s.count for s in stats)
    distribution = {s.mood_level: {"count": s.count, "pct": round(s.count/total*100, 1) if total else 0} for s in stats}
    return {
        "distribution": distribution,
        "total_logs": total,
        "period_days": days,
    }


def check_mood_decline(db: Session, resident_id: int):
    recent = db.query(MoodLog).filter(
        MoodLog.resident_id == resident_id,
    ).order_by(desc(MoodLog.logged_at)).limit(3).all()
    if len(recent) >= 3 and all(m.mood_level <= 2 for m in recent):
        existing = db.query(BehavioralPattern).filter(
            BehavioralPattern.resident_id == resident_id,
            BehavioralPattern.pattern_type == "mood_decline",
            BehavioralPattern.is_active == True,
        ).first()
        if not existing:
            pattern = BehavioralPattern(
                resident_id=resident_id,
                pattern_type="mood_decline",
                confidence=0.8,
                description="Resident has logged low mood (<=2) for 3 consecutive entries",
                recommendation="Staff attention recommended. Consider counseling or engaging activities.",
            )
            db.add(pattern)
            db.commit()
