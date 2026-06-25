from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class MoodLog(Base):
    __tablename__ = "mood_logs"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    mood_level = Column(Integer, nullable=False)
    mood_label = Column(String(50))
    emotion_tags = Column(String(500))
    reason_text = Column(Text)
    context_activity = Column(String(200))
    logged_at = Column(DateTime(timezone=True), server_default=func.now())
    logged_by = Column(String(20), default="resident")

    resident = relationship("Resident", backref="mood_logs")


class BehavioralPattern(Base):
    __tablename__ = "behavioral_patterns"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    pattern_type = Column(String(50))
    detected_at = Column(DateTime(timezone=True), server_default=func.now())
    confidence = Column(Float)
    description = Column(Text)
    recommendation = Column(Text)
    is_reviewed = Column(Boolean, default=False)
    reviewed_by = Column(Integer, ForeignKey("users.id"))
    is_active = Column(Boolean, default=True)
