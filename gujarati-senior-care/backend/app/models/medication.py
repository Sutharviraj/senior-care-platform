from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, Time, ARRAY
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class Medication(Base):
    __tablename__ = "medications"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    generic_name = Column(String(200))
    category = Column(String(100))
    dosage_form = Column(String(50))
    strength = Column(String(50))
    manufacturer = Column(String(200))
    requires_prescription = Column(Boolean, default=True)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    name = Column(String(200), nullable=False)
    contact_person = Column(String(200))
    phone = Column(String(20))
    email = Column(String(200))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class MedicineInventory(Base):
    __tablename__ = "medicine_inventory"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    medication_id = Column(Integer, ForeignKey("medications.id"), nullable=False)
    batch_number = Column(String(100))
    expiry_date = Column(Date, nullable=False)
    quantity = Column(Integer, default=0)
    unit = Column(String(20))
    reorder_level = Column(Integer, default=10)
    unit_cost = Column(Float)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    last_restocked = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    medication = relationship("Medication")


class MedicationSchedule(Base):
    __tablename__ = "medication_schedules"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    medication_id = Column(Integer, ForeignKey("medications.id"), nullable=False)
    inventory_id = Column(Integer, ForeignKey("medicine_inventory.id"))
    dosage = Column(String(50), nullable=False)
    route = Column(String(50))
    frequency = Column(String(100))
    times = Column(String(200))
    start_date = Column(Date, nullable=False)
    end_date = Column(Date)
    is_prn = Column(Boolean, default=False)
    prn_reason = Column(String(200))
    prescribing_doctor = Column(String(200))
    instructions = Column(Text)
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    resident = relationship("Resident")
    medication = relationship("Medication")


class MedicationLog(Base):
    __tablename__ = "medication_logs"

    id = Column(Integer, primary_key=True, index=True)
    schedule_id = Column(Integer, ForeignKey("medication_schedules.id"), nullable=False)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    administered_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    scheduled_time = Column(String(20))
    administered_at = Column(DateTime(timezone=True))
    status = Column(String(20), default="administered")
    actual_dosage = Column(String(50))
    refusal_reason = Column(Text)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    schedule = relationship("MedicationSchedule")
    resident = relationship("Resident")
    admin = relationship("User")
