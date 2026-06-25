from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date
from ..database import get_db
from ..models.game import (
    CognitiveQuiz, QuizQuestion, QuizAttempt,
    MemoryGame, MemoryGameAttempt, DailyBrainScore, CognitiveAssessment,
)
from ..models.user import User
from ..models.resident import Resident
from ..schemas import QuizSubmit
from ..auth import get_current_user
import random

router = APIRouter(prefix="/api/games", tags=["Brain Games"])


@router.get("/quizzes")
def list_quizzes(
    category: Optional[str] = None,
    difficulty: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(CognitiveQuiz).filter(CognitiveQuiz.is_active == True)
    if category:
        query = query.filter(CognitiveQuiz.category == category)
    if difficulty:
        query = query.filter(CognitiveQuiz.difficulty == difficulty)
    return {"quizzes": query.all()}


@router.get("/quizzes/{quiz_id}")
def get_quiz(quiz_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    quiz = db.query(CognitiveQuiz).filter(CognitiveQuiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    questions = db.query(QuizQuestion).filter(
        QuizQuestion.quiz_id == quiz_id
    ).order_by(QuizQuestion.order_index).all()
    return {"quiz": quiz, "questions": questions}


@router.post("/quizzes/{quiz_id}/attempt")
def submit_quiz(
    quiz_id: int, data: QuizSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    questions = db.query(QuizQuestion).filter(
        QuizQuestion.quiz_id == quiz_id
    ).order_by(QuizQuestion.order_index).all()

    score = 0
    max_score = sum(q.points or 10 for q in questions)
    details = []
    for i, q in enumerate(questions):
        correct = q.correct_answer
        selected = data.answers[i].selected_answer if i < len(data.answers) else ""
        is_correct = selected == correct
        if is_correct:
            score += q.points or 10
        details.append({
            "question_id": q.id,
            "selected": selected,
            "correct": correct,
            "is_correct": is_correct,
        })

    percentage = round((score / max_score) * 100, 2) if max_score > 0 else 0
    attempt = QuizAttempt(
        resident_id=data.resident_id,
        quiz_id=quiz_id,
        score=score,
        max_score=max_score,
        percentage=percentage,
        answers=details,
    )
    db.add(attempt)
    db.commit()

    update_daily_brain_score(db, data.resident_id)
    return {
        "attempt_id": attempt.id,
        "score": score,
        "max_score": max_score,
        "percentage": percentage,
        "details": details,
    }


@router.get("/memory")
def list_memory_games(
    difficulty: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(MemoryGame).filter(MemoryGame.is_active == True)
    if difficulty:
        query = query.filter(MemoryGame.difficulty == difficulty)
    return {"games": query.all()}


@router.post("/memory/{game_id}/attempt")
def submit_memory_game(
    game_id: int, data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempt = MemoryGameAttempt(
        resident_id=data["resident_id"],
        game_id=game_id,
        score=data.get("score", 0),
        moves=data.get("moves", 0),
        time_taken_seconds=data.get("time_taken_seconds", 0),
        completed=data.get("completed", True),
    )
    db.add(attempt)
    db.commit()
    update_daily_brain_score(db, data["resident_id"])
    return {"message": "Game result saved", "id": attempt.id}


@router.get("/daily-score/{resident_id}")
def get_daily_brain_score(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    score = db.query(DailyBrainScore).filter(
        DailyBrainScore.resident_id == resident_id,
        DailyBrainScore.score_date == today,
    ).first()
    if not score:
        return {"total_score": 0, "games_played": 0, "quizzes_taken": 0, "streak_days": 0}
    return score


@router.get("/history/{resident_id}")
def get_game_history(
    resident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quizzes = db.query(QuizAttempt).filter(
        QuizAttempt.resident_id == resident_id
    ).order_by(QuizAttempt.completed_at.desc()).limit(20).all()
    games = db.query(MemoryGameAttempt).filter(
        MemoryGameAttempt.resident_id == resident_id
    ).order_by(MemoryGameAttempt.attempted_at.desc()).limit(20).all()
    daily_scores = db.query(DailyBrainScore).filter(
        DailyBrainScore.resident_id == resident_id
    ).order_by(DailyBrainScore.score_date.desc()).limit(30).all()
    return {"quizzes": quizzes, "memory_games": games, "daily_scores": daily_scores}


def update_daily_brain_score(db: Session, resident_id: int):
    today = date.today()
    score = db.query(DailyBrainScore).filter(
        DailyBrainScore.resident_id == resident_id,
        DailyBrainScore.score_date == today,
    ).first()
    if not score:
        score = DailyBrainScore(resident_id=resident_id, score_date=today)
        db.add(score)
    quiz_count = db.query(QuizAttempt).filter(
        QuizAttempt.resident_id == resident_id,
        QuizAttempt.completed_at >= today.strftime("%Y-%m-%d"),
    ).count()
    game_count = db.query(MemoryGameAttempt).filter(
        MemoryGameAttempt.resident_id == resident_id,
        MemoryGameAttempt.attempted_at >= today.strftime("%Y-%m-%d"),
    ).count()
    score.games_played = game_count
    score.quizzes_taken = quiz_count
    score.total_score = min(100, (quiz_count * 20 + game_count * 15))
    db.commit()
