from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, Time
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    name = Column(String(200), nullable=False)
    name_gujarati = Column(String(200))
    category = Column(String(50))
    description = Column(Text)
    duration_minutes = Column(Integer)
    is_guided = Column(Boolean, default=False)
    guide_video_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ActivitySchedule(Base):
    __tablename__ = "activity_schedules"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    activity_id = Column(Integer, ForeignKey("activities.id"), nullable=False)
    title = Column(String(200))
    scheduled_date = Column(Date, nullable=False)
    scheduled_time = Column(String(20))
    repeat_type = Column(String(20))
    repeat_days = Column(String(100))
    assigned_to_resident = Column(Integer, ForeignKey("residents.id"), nullable=True)
    assigned_group = Column(String(100))
    location = Column(String(200))
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    activity = relationship("Activity")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    schedule_id = Column(Integer, ForeignKey("activity_schedules.id"), nullable=False)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=True)
    status = Column(String(20), default="pending")
    completion_pct = Column(Float)
    feedback = Column(Text)
    logged_at = Column(DateTime(timezone=True), server_default=func.now())
    logged_by = Column(Integer, ForeignKey("users.id"))


class WaterIntake(Base):
    __tablename__ = "water_intake"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    amount_ml = Column(Integer, nullable=False)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    recorded_by = Column(Integer, ForeignKey("users.id"))
