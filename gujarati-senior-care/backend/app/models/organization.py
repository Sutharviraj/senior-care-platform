from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON, Date
from sqlalchemy.sql import func
from ..database import Base


class Organization(Base):
    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    type = Column(String(50), default="old_age_home")
    registration_no = Column(String(100))
    address = Column(Text)
    city = Column(String(100))
    state = Column(String(100), default="Gujarat")
    pincode = Column(String(10))
    phone = Column(String(20))
    email = Column(String(200))
    capacity = Column(Integer, default=0)
    current_occupancy = Column(Integer, default=0)
    settings = Column(JSON, default={})
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
