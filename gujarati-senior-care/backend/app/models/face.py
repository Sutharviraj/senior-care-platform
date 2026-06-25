from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, JSON
from sqlalchemy.sql import func
from ..database import Base


class FaceEmbedding(Base):
    __tablename__ = "face_embeddings"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    embedding = Column(Text, nullable=False)
    image_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    registered_at = Column(DateTime(timezone=True), server_default=func.now())
    last_detected_at = Column(DateTime(timezone=True), nullable=True)


class FaceRecognitionLog(Base):
    __tablename__ = "face_recognition_logs"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=True)
    confidence = Column(Float)
    camera_id = Column(String(100))
    image_url = Column(String(500))
    detected_at = Column(DateTime(timezone=True), server_default=func.now())


class FallDetectionEvent(Base):
    __tablename__ = "fall_detection_events"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=True)
    camera_id = Column(String(100))
    confidence = Column(Float)
    snapshot_url = Column(String(500))
    location = Column(String(200))
    is_verified = Column(Boolean, default=False)
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    alert_sent_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class EmotionRecognitionLog(Base):
    __tablename__ = "emotion_recognition_logs"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    emotion = Column(String(50))
    confidence = Column(Float)
    camera_id = Column(String(100))
    image_url = Column(String(500))
    detected_at = Column(DateTime(timezone=True), server_default=func.now())


class HealthRiskPrediction(Base):
    __tablename__ = "health_risk_predictions"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    risk_type = Column(String(50))
    risk_score = Column(Float)
    risk_level = Column(String(20))
    contributing_factors = Column(JSON)
    recommendation = Column(Text)
    model_version = Column(String(50))
    predicted_at = Column(DateTime(timezone=True), server_default=func.now())
    is_actioned = Column(Boolean, default=False)


class WellnessRecommendation(Base):
    __tablename__ = "wellness_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    recommendation_type = Column(String(50))
    content = Column(Text, nullable=False)
    content_gujarati = Column(Text)
    priority = Column(String(20))
    is_implemented = Column(Boolean, default=False)
    implemented_at = Column(DateTime(timezone=True), nullable=True)
    feedback = Column(Text)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())
