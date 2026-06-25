from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime, timezone, date
from ..database import get_db
from ..models.user import User
from ..models.ai_conversation import AIConversation, AIStory, StoryListen, Bhajan, BhajanPlay, DailyMotivation
from ..services.ai_service import ai_service
from ..schemas import AIChatRequest, AIChatResponse
from ..auth import get_current_user
import uuid

router = APIRouter(prefix="/api/ai", tags=["Gujarati AI Companion"])


@router.post("/chat", response_model=AIChatResponse)
def chat(request: AIChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    session_id = request.session_id or str(uuid.uuid4())
    from ..models.resident import Resident
    resident = db.query(Resident).filter(Resident.id == request.resident_id).first()
    resident_name = f"{resident.first_name} {resident.last_name}" if resident else "મિત્ર"

    resident_context = None
    if resident:
        today = date.today()
        age = None
        if resident.date_of_birth:
            age = today.year - resident.date_of_birth.year - ((today.month, today.day) < (resident.date_of_birth.month, resident.date_of_birth.day))
        resident_context = {
            "age": age,
            "language": resident.primary_language or "gujarati",
        }

        from ..models.medication import MedicationSchedule
        from ..models.health import VitalBP
        from ..models.mood import MoodLog
        pending_meds = db.query(MedicationSchedule).filter(
            MedicationSchedule.resident_id == resident.id,
            MedicationSchedule.is_active == True,
        ).count()
        recent_bp = db.query(VitalBP).filter(
            VitalBP.resident_id == resident.id
        ).order_by(VitalBP.recorded_at.desc()).first()
        recent_mood = db.query(MoodLog).filter(
            MoodLog.resident_id == resident.id
        ).order_by(MoodLog.recorded_at.desc()).first()

    result = ai_service.get_chat_response(request.message, session_id, resident_name, resident_context)

    db_convo = AIConversation(
        resident_id=request.resident_id,
        session_id=session_id,
        message_type="user_text",
        content=request.message,
        content_gujarati=request.message,
    )
    db.add(db_convo)

    db_response = AIConversation(
        resident_id=request.resident_id,
        session_id=session_id,
        message_type="ai_response",
        content=result["response"],
        content_gujarati=result["response_gujarati"],
    )
    db.add(db_response)
    db.commit()

    return AIChatResponse(
        response=result["response"],
        response_gujarati=result["response_gujarati"],
        session_id=session_id,
        type=result.get("type", "chat"),
        source=result.get("source"),
    )


@router.post("/voice-chat")
async def voice_chat(
    resident_id: int = Form(...),
    audio: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    audio_data = await audio.read()
    text = ai_service.speech_to_text(audio_data)
    session_id = str(uuid.uuid4())
    from ..models.resident import Resident
    resident = db.query(Resident).filter(Resident.id == resident_id).first()
    resident_name = f"{resident.first_name} {resident.last_name}" if resident else "મિત્ર"
    result = ai_service.get_chat_response(text, session_id, resident_name)
    return AIChatResponse(
        response=result["response"],
        response_gujarati=result["response_gujarati"],
        session_id=session_id,
        type=result.get("type", "chat"),
        source=result.get("source"),
    )


@router.post("/speech-to-text")
async def speech_to_text(audio: UploadFile = File(...)):
    audio_data = await audio.read()
    text = ai_service.speech_to_text(audio_data)
    return {"text": text}


@router.post("/text-to-speech")
def text_to_speech(text: str):
    audio_path = ai_service.text_to_speech(text)
    if audio_path:
        return {"audio_url": audio_path}
    return {"error": "TTS not available"}


@router.get("/stories")
def list_stories(
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    stories = db.query(AIStory).filter(AIStory.is_active == True)
    if category:
        stories = stories.filter(AIStory.category == category)
    db_stories = stories.all()
    if not db_stories:
        built_in = ai_service.get_story_list(category)
        return {"stories": built_in}
    return {"stories": db_stories}


@router.get("/stories/{story_id}")
def get_story(story_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    story = db.query(AIStory).filter(AIStory.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story


@router.post("/stories/{story_id}/play")
def listen_story(
    story_id: int, resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listen = StoryListen(resident_id=resident_id, story_id=story_id, completed=True)
    db.add(listen)
    story = db.query(AIStory).filter(AIStory.id == story_id).first()
    if story:
        story.play_count = (story.play_count or 0) + 1
    db.commit()
    return {"message": "Story listened"}


@router.get("/bhajans")
def list_bhajans(
    mood: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bhajans = db.query(Bhajan).filter(Bhajan.is_active == True)
    if mood:
        bhajans = bhajans.filter(Bhajan.mood == mood)
    db_bhajans = bhajans.all()
    if not db_bhajans:
        return {"bhajans": ai_service.get_bhajan_list(mood)}
    return {"bhajans": db_bhajans}


@router.post("/bhajans/{bhajan_id}/play")
def play_bhajan(
    bhajan_id: int, resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    play = BhajanPlay(resident_id=resident_id, bhajan_id=bhajan_id)
    db.add(play)
    bhajan = db.query(Bhajan).filter(Bhajan.id == bhajan_id).first()
    if bhajan:
        bhajan.play_count = (bhajan.play_count or 0) + 1
    db.commit()
    return {"message": "Bhajan played"}


@router.get("/motivation")
def get_daily_motivation(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from datetime import date
    today = str(date.today())
    db_motivation = db.query(DailyMotivation).filter(
        DailyMotivation.scheduled_date == today,
        DailyMotivation.is_active == True,
    ).first()
    if db_motivation:
        return {
            "content_gujarati": db_motivation.content_gujarati,
            "content_english": db_motivation.content_english,
            "author": db_motivation.author,
        }
    return {
        "content_gujarati": ai_service.get_daily_motivation(),
        "content_english": "Stay positive and keep smiling!",
        "author": "AI Companion",
    }


@router.get("/conversations/{resident_id}")
def get_conversations(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    convos = db.query(AIConversation).filter(
        AIConversation.resident_id == resident_id
    ).order_by(AIConversation.created_at.asc()).limit(50).all()
    return {"conversations": convos}
