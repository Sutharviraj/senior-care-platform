from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, Time
from sqlalchemy.sql import func
from ..database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    recipient_id = Column(Integer, nullable=True)
    recipient_role = Column(String(20))
    notification_type = Column(String(30))
    title = Column(String(200))
    title_gujarati = Column(String(200))
    body = Column(Text)
    body_gujarati = Column(Text)
    is_read = Column(Boolean, default=False)
    is_voice = Column(Boolean, default=False)
    read_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class StaffNote(Base):
    __tablename__ = "staff_notes"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    staff_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    note_type = Column(String(30))
    content = Column(Text, nullable=False)
    severity = Column(String(20), default="info")
    is_private = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class IncidentReport(Base):
    __tablename__ = "incident_reports"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=True)
    reported_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    incident_type = Column(String(50))
    incident_date = Column(Date, nullable=False)
    incident_time = Column(String(20))
    location = Column(String(200))
    description = Column(Text, nullable=False)
    immediate_action = Column(Text)
    severity = Column(String(20))
    is_closed = Column(Boolean, default=False)
    closed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    closed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    attendance_date = Column(Date, nullable=False)
    check_in = Column(DateTime(timezone=True), nullable=True)
    check_out = Column(DateTime(timezone=True), nullable=True)
    status = Column(String(20), default="present")
    leave_reason = Column(Text)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
