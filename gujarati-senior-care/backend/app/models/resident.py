from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class Resident(Base):
    __tablename__ = "residents"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)
    unique_id = Column(String(50), unique=True)
    first_name = Column(String(100), nullable=False)
    middle_name = Column(String(100))
    last_name = Column(String(100), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    gender = Column(String(10))
    blood_group = Column(String(5))
    phone = Column(String(20))
    emergency_contact_name = Column(String(200))
    emergency_contact_phone = Column(String(20))
    emergency_contact_relation = Column(String(100))
    primary_language = Column(String(20), default="gujarati")
    literacy_level = Column(String(20))
    admission_date = Column(Date, nullable=False)
    admission_type = Column(String(50))
    fee_amount = Column(Float)
    photo = Column(String(500))
    status = Column(String(20), default="active")
    discharge_date = Column(Date)
    discharge_reason = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    medical_conditions = relationship("MedicalCondition", back_populates="resident")
    allergies = relationship("Allergy", back_populates="resident")


class MedicalCondition(Base):
    __tablename__ = "medical_conditions"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    condition_name = Column(String(200), nullable=False)
    category = Column(String(50))
    diagnosed_date = Column(Date)
    severity = Column(String(20))
    is_active = Column(Boolean, default=True)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    resident = relationship("Resident", back_populates="medical_conditions")


class Allergy(Base):
    __tablename__ = "allergies"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    allergen = Column(String(200), nullable=False)
    reaction = Column(Text)
    severity = Column(String(20))
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    resident = relationship("Resident", back_populates="allergies")


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    room_number = Column(String(20), nullable=False)
    floor = Column(String(50))
    wing = Column(String(50))
    room_type = Column(String(50))
    capacity = Column(Integer, default=1)
    monthly_rent = Column(Float)
    is_accessible = Column(Boolean, default=False)
    notes = Column(Text)


class Bed(Base):
    __tablename__ = "beds"

    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=False)
    bed_label = Column(String(20))
    is_occupied = Column(Boolean, default=False)
    current_resident_id = Column(Integer, ForeignKey("residents.id"), nullable=True)
    last_occupied_at = Column(DateTime(timezone=True))
    notes = Column(Text)
