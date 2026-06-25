from pydantic import BaseModel, EmailStr
from typing import Optional, Any
from datetime import date, datetime
from enum import Enum


class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    phone: Optional[str] = None
    role: str = "care_staff"
    organization_id: Optional[int] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    phone: Optional[str] = None
    role: str
    is_active: bool
    preferred_language: Optional[str] = "gu"
    resident_id: Optional[int] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class ResidentCreate(BaseModel):
    first_name: str
    middle_name: Optional[str] = None
    last_name: str
    date_of_birth: date
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    primary_language: str = "gujarati"
    admission_date: date
    admission_type: Optional[str] = None
    fee_amount: Optional[float] = None
    organization_id: Optional[int] = None


class ResidentResponse(BaseModel):
    id: int
    unique_id: Optional[str] = None
    first_name: str
    middle_name: Optional[str] = None
    last_name: str
    date_of_birth: date
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    primary_language: str
    admission_date: date
    status: str
    photo: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class VitalsBP(BaseModel):
    systolic: int
    diastolic: int
    heart_rate: Optional[int] = None
    notes: Optional[str] = None


class VitalsSugar(BaseModel):
    glucose_level: float
    measurement_type: Optional[str] = None
    notes: Optional[str] = None


class VitalsWeight(BaseModel):
    weight_kg: float
    height_cm: Optional[float] = None
    notes: Optional[str] = None


class VitalsOxygen(BaseModel):
    sp02: int
    heart_rate: Optional[int] = None
    notes: Optional[str] = None


class MedicationScheduleCreate(BaseModel):
    resident_id: int
    medication_id: int = 0
    medication_name: Optional[str] = None
    dosage: str
    frequency: str
    times: str
    start_date: date
    end_date: Optional[date] = None
    prescribing_doctor: Optional[str] = None
    instructions: Optional[str] = None


class MoodLogCreate(BaseModel):
    resident_id: int
    mood_level: int
    mood_label: Optional[str] = None
    emotion_tags: Optional[str] = None
    reason_text: Optional[str] = None


class DonationCreate(BaseModel):
    donor_id: int
    amount: float
    donation_date: date
    payment_mode: Optional[str] = None
    purpose: Optional[str] = None
    notes: Optional[str] = None


class DonorCreate(BaseModel):
    name: str
    donor_type: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    pan_number: Optional[str] = None


class ActivityScheduleCreate(BaseModel):
    activity_id: int
    title: Optional[str] = None
    scheduled_date: date
    scheduled_time: str
    repeat_type: Optional[str] = None
    assigned_to_resident: Optional[int] = None
    location: Optional[str] = None


class VolunteerCreate(BaseModel):
    first_name: str
    last_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    skills: Optional[str] = None
    availability: Optional[str] = None


class FaceRegisterModel(BaseModel):
    resident_id: int
    image_base64: str


class AIChatRequest(BaseModel):
    resident_id: int
    message: str
    session_id: Optional[str] = None


class AIChatResponse(BaseModel):
    response: str
    response_gujarati: str
    audio_url: Optional[str] = None
    session_id: str
    type: str = "chat"
    source: Optional[str] = None


class QuizAnswer(BaseModel):
    question_id: int
    selected_answer: str
    time_spent: int


class QuizSubmit(BaseModel):
    resident_id: int
    answers: list[QuizAnswer]


class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    size: int
    total_pages: int
