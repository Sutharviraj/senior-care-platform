from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, JSON
from sqlalchemy.sql import func
from ..database import Base


class Volunteer(Base):
    __tablename__ = "volunteers"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(200))
    phone = Column(String(20))
    age = Column(Integer)
    occupation = Column(String(200))
    skills = Column(String(500))
    availability = Column(String(500))
    background_check = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    joined_date = Column(Date)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class VolunteerSchedule(Base):
    __tablename__ = "volunteer_schedules"

    id = Column(Integer, primary_key=True, index=True)
    volunteer_id = Column(Integer, ForeignKey("volunteers.id"), nullable=False)
    scheduled_date = Column(Date, nullable=False)
    start_time = Column(String(20))
    end_time = Column(String(20))
    activity = Column(String(200))
    checked_in_at = Column(DateTime(timezone=True))
    checked_out_at = Column(DateTime(timezone=True))
    status = Column(String(20), default="scheduled")
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class VolunteerHoursLog(Base):
    __tablename__ = "volunteer_hours_log"

    id = Column(Integer, primary_key=True, index=True)
    volunteer_id = Column(Integer, ForeignKey("volunteers.id"), nullable=False)
    date = Column(Date, nullable=False)
    hours_logged = Column(Float, nullable=False)
    activity = Column(String(200))
    approved_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
