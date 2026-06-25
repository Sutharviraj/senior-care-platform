from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, JSON
from sqlalchemy.sql import func
from ..database import Base


class AIConversation(Base):
    __tablename__ = "ai_conversations"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    session_id = Column(String(100), nullable=False)
    message_type = Column(String(20))
    content = Column(Text, nullable=False)
    content_gujarati = Column(Text)
    audio_url = Column(String(500))
    sentiment = Column(String(50))
    duration_seconds = Column(Integer)
    metadata_json = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class AIStory(Base):
    __tablename__ = "ai_stories"

    id = Column(Integer, primary_key=True, index=True)
    title_gujarati = Column(String(300), nullable=False)
    title_english = Column(String(300))
    category = Column(String(50))
    content_gujarati = Column(Text, nullable=False)
    audio_url = Column(String(500))
    duration_minutes = Column(Integer)
    difficulty_level = Column(String(20))
    image_url = Column(String(500))
    likes_count = Column(Integer, default=0)
    play_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class StoryListen(Base):
    __tablename__ = "story_listens"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    story_id = Column(Integer, ForeignKey("ai_stories.id"), nullable=False)
    listened_at = Column(DateTime(timezone=True), server_default=func.now())
    completed = Column(Boolean, default=False)
    completion_pct = Column(Float)
    rating = Column(Integer)


class Bhajan(Base):
    __tablename__ = "bhajans"

    id = Column(Integer, primary_key=True, index=True)
    title_gujarati = Column(String(300), nullable=False)
    title_english = Column(String(300))
    deity_theme = Column(String(100))
    mood = Column(String(30))
    audio_url = Column(String(500))
    video_url = Column(String(500))
    duration_minutes = Column(Integer)
    lyrics_gujarati = Column(Text)
    likes_count = Column(Integer, default=0)
    play_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class BhajanPlay(Base):
    __tablename__ = "bhajan_plays"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    bhajan_id = Column(Integer, ForeignKey("bhajans.id"), nullable=False)
    played_at = Column(DateTime(timezone=True), server_default=func.now())


class DailyMotivation(Base):
    __tablename__ = "daily_motivations"

    id = Column(Integer, primary_key=True, index=True)
    content_gujarati = Column(Text, nullable=False)
    content_english = Column(Text)
    category = Column(String(30))
    author = Column(String(200))
    scheduled_date = Column(String(20))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
