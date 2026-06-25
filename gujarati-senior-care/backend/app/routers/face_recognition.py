from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional, List
import json
import base64
from ..database import get_db
from ..models.face import FaceEmbedding, FaceRecognitionLog, FallDetectionEvent, EmotionRecognitionLog, HealthRiskPrediction, WellnessRecommendation
from ..models.user import User
from ..models.resident import Resident
from ..schemas import FaceRegisterModel
from ..auth import get_current_user, require_role
from ..services.face_service import face_service
from datetime import datetime, timezone

router = APIRouter(prefix="/api/face", tags=["Face Recognition"])


@router.post("/register")
def register_face(
    resident_id: int = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("system_admin", "ngo_admin")),
):
    resident = db.query(Resident).filter(Resident.id == resident_id).first()
    if not resident:
        raise HTTPException(status_code=404, detail="Resident not found")
    image_data = image.file.read()
    name = f"{resident.first_name} {resident.last_name}"
    success = face_service.register_face(resident_id, name, image_data)
    if success:
        existing = db.query(FaceEmbedding).filter(
            FaceEmbedding.resident_id == resident_id
        ).first()
        if not existing:
            embedding = FaceEmbedding(
                resident_id=resident_id,
                embedding="registered",
                image_url=f"face_{resident_id}.jpg",
            )
            db.add(embedding)
            db.commit()
        return {"message": f"Face registered for {name}", "resident_id": resident_id}
    raise HTTPException(status_code=500, detail="Face registration failed")


@router.post("/recognize")
async def recognize_face(image: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    image_data = await image.read()
    results = face_service.recognize(image_data)
    if results and results[0]["resident_id"]:
        log = FaceRecognitionLog(
            resident_id=results[0]["resident_id"],
            confidence=results[0]["confidence"],
        )
        db.add(log)
        db.commit()
    return {"matches": results}


@router.post("/capture")
def capture_and_recognize(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    image_data = face_service.capture_from_camera()
    if not image_data:
        return {"matches": [], "error": "Camera not available"}
    results = face_service.recognize(image_data)
    faces = face_service.detect_faces(image_data)
    return {"matches": results, "faces_detected": len(faces)}


@router.get("/logs")
def get_recognition_logs(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    logs = db.query(FaceRecognitionLog).order_by(
        FaceRecognitionLog.detected_at.desc()
    ).limit(limit).all()
    result = []
    for log in logs:
        res = db.query(Resident).filter(Resident.id == log.resident_id).first()
        result.append({
            "id": log.id,
            "resident_name": f"{res.first_name} {res.last_name}" if res else "Unknown",
            "confidence": log.confidence,
            "detected_at": str(log.detected_at),
        })
    return {"logs": result}


@router.get("/registered")
def get_registered_faces(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    faces = db.query(FaceEmbedding).all()
    result = []
    for f in faces:
        res = db.query(Resident).filter(Resident.id == f.resident_id).first()
        result.append({
            "id": f.id,
            "resident_id": f.resident_id,
            "resident_name": f"{res.first_name} {res.last_name}" if res else "Unknown",
            "created_at": str(f.created_at) if hasattr(f, 'created_at') else None,
        })
    return {"faces": result}


@router.post("/detect-faces")
async def detect_faces(image: UploadFile = File(...)):
    image_data = await image.read()
    faces = face_service.detect_faces(image_data)
    return {"faces": faces, "count": len(faces)}


@router.post("/detect-fall")
async def detect_fall(image: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    image_data = await image.read()
    result = face_service.detect_fall(image_data)
    if result.get("fall_detected"):
        event = FallDetectionEvent(
            confidence=result.get("confidence", 0),
            is_verified=False,
        )
        db.add(event)
        db.commit()
    return result


@router.post("/detect-emotion")
async def detect_emotion(
    resident_id: int = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    image_data = await image.read()
    result = face_service.detect_emotion(image_data)
    emotion_log = EmotionRecognitionLog(
        resident_id=resident_id,
        emotion=result.get("emotion", "neutral"),
        confidence=result.get("confidence", 0),
    )
    db.add(emotion_log)
    db.commit()
    return result


@router.get("/emotion-history/{resident_id}")
def get_emotion_history(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    logs = db.query(EmotionRecognitionLog).filter(
        EmotionRecognitionLog.resident_id == resident_id
    ).order_by(EmotionRecognitionLog.detected_at.desc()).limit(50).all()
    return {"emotions": logs}


@router.get("/health-risk/{resident_id}")
def get_health_risks(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    risks = db.query(HealthRiskPrediction).filter(
        HealthRiskPrediction.resident_id == resident_id,
    ).order_by(HealthRiskPrediction.predicted_at.desc()).all()
    return {"risks": risks}


@router.get("/recommendations/{resident_id}")
def get_recommendations(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    recs = db.query(WellnessRecommendation).filter(
        WellnessRecommendation.resident_id == resident_id,
    ).order_by(WellnessRecommendation.generated_at.desc()).all()
    return {"recommendations": recs}
