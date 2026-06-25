from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, Float, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base


class CognitiveQuiz(Base):
    __tablename__ = "cognitive_quizzes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200))
    category = Column(String(50))
    difficulty = Column(Integer)
    time_limit_seconds = Column(Integer)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("cognitive_quizzes.id"), nullable=False)
    question_text = Column(Text, nullable=False)
    question_gujarati = Column(Text, nullable=False)
    options = Column(JSON, nullable=False)
    correct_answer = Column(String(10), nullable=False)
    explanation = Column(Text)
    points = Column(Integer, default=10)
    order_index = Column(Integer, nullable=False)


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    quiz_id = Column(Integer, ForeignKey("cognitive_quizzes.id"), nullable=False)
    score = Column(Integer, nullable=False)
    max_score = Column(Integer, nullable=False)
    percentage = Column(Float)
    time_taken_seconds = Column(Integer)
    answers = Column(JSON)
    completed_at = Column(DateTime(timezone=True), server_default=func.now())

    resident = relationship("Resident")
    quiz = relationship("CognitiveQuiz")


class MemoryGame(Base):
    __tablename__ = "memory_games"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200))
    game_type = Column(String(50))
    theme = Column(String(100))
    difficulty = Column(Integer)
    grid_size = Column(String(10))
    card_data = Column(JSON)
    is_active = Column(Boolean, default=True)


class MemoryGameAttempt(Base):
    __tablename__ = "memory_game_attempts"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    game_id = Column(Integer, ForeignKey("memory_games.id"), nullable=False)
    score = Column(Integer)
    moves = Column(Integer)
    time_taken_seconds = Column(Integer)
    completed = Column(Boolean, default=False)
    attempted_at = Column(DateTime(timezone=True), server_default=func.now())


class CognitiveAssessment(Base):
    __tablename__ = "cognitive_assessments"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    assessment_type = Column(String(20))
    score = Column(Integer, nullable=False)
    max_score = Column(Integer, nullable=False)
    severity = Column(String(30))
    responses = Column(JSON)
    assessed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    notes = Column(Text)
    assessed_at = Column(DateTime(timezone=True), server_default=func.now())


class DailyBrainScore(Base):
    __tablename__ = "daily_brain_scores"

    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("residents.id"), nullable=False)
    score_date = Column(Date, nullable=False)
    total_score = Column(Integer, default=0)
    games_played = Column(Integer, default=0)
    quizzes_taken = Column(Integer, default=0)
    avg_accuracy = Column(Float)
    streak_days = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
