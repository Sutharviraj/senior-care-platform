from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class Donor(Base):
    __tablename__ = "donors"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    name = Column(String(200), nullable=False)
    donor_type = Column(String(50))
    contact_person = Column(String(200))
    email = Column(String(200))
    phone = Column(String(20))
    address = Column(Text)
    pan_number = Column(String(20))
    is_anonymous = Column(Boolean, default=False)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Donation(Base):
    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    donor_id = Column(Integer, ForeignKey("donors.id"), nullable=False)
    amount = Column(Float, nullable=False)
    donation_date = Column(Date, nullable=False)
    payment_mode = Column(String(30))
    transaction_id = Column(String(200))
    purpose = Column(String(300))
    receipt_number = Column(String(100), unique=True)
    receipt_generated = Column(Boolean, default=False)
    notes = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    donor = relationship("Donor")


class DonationReceipt(Base):
    __tablename__ = "donation_receipts"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("donations.id"), unique=True, nullable=False)
    receipt_number = Column(String(100), nullable=False)
    receipt_date = Column(Date, nullable=False)
    is_80g_eligible = Column(Boolean, default=False)
    pdf_url = Column(String(500))
    generated_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
