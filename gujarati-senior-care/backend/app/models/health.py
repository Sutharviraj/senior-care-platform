from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class VitalBP(Base):
    __tablename__ = "vitals_bp"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    systolic = Column(Integer, nullable=False)
    diastolic = Column(Integer, nullable=False)
    heart_rate = Column(Integer)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    recorded_by = Column(Integer, ForeignKey("users.id"))
    notes = Column(Text)

    resident = relationship("Resident", backref="bp_readings")


class VitalBloodSugar(Base):
    __tablename__ = "vitals_blood_sugar"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    glucose_level = Column(Float, nullable=False)
    measurement_type = Column(String(30))
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    recorded_by = Column(Integer, ForeignKey("users.id"))
    notes = Column(Text)

    resident = relationship("Resident", backref="sugar_readings")


class VitalWeight(Base):
    __tablename__ = "vitals_weight"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    weight_kg = Column(Float, nullable=False)
    height_cm = Column(Float)
    bmi = Column(Float)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    recorded_by = Column(Integer, ForeignKey("users.id"))
    notes = Column(Text)

    resident = relationship("Resident", backref="weight_readings")


class VitalOxygen(Base):
    __tablename__ = "vitals_oxygen"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    sp02 = Column(Integer, nullable=False)
    heart_rate = Column(Integer)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    recorded_by = Column(Integer, ForeignKey("users.id"))
    notes = Column(Text)

    resident = relationship("Resident", backref="oxygen_readings")


class VitalTemperature(Base):
    __tablename__ = "vitals_temperature"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    temperature = Column(Float, nullable=False)
    measurement_site = Column(String(20))
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    recorded_by = Column(Integer, ForeignKey("users.id"))
    notes = Column(Text)


class DoctorVisit(Base):
    __tablename__ = "doctor_visits"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    visit_date = Column(Date, nullable=False)
    visit_type = Column(String(30))
    doctor_name = Column(String(200), nullable=False)
    doctor_specialty = Column(String(200))
    hospital_clinic = Column(String(200))
    diagnosis = Column(Text)
    prescription = Column(Text)
    investigations = Column(Text)
    follow_up_date = Column(Date)
    notes = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    resident = relationship("Resident", backref="doctor_visits")
