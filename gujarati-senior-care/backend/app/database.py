from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from sqlalchemy.pool import StaticPool
from .config import settings
import os

DATABASE_URL = settings.DATABASE_URL

if os.environ.get("USE_POSTGRES") == "true" and settings.POSTGRES_DATABASE_URL:
    DATABASE_URL = settings.POSTGRES_DATABASE_URL
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
else:
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )


@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    if "sqlite" in DATABASE_URL:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    from .models.user import User
    from .models.resident import Resident, MedicalCondition, Allergy, Room, Bed
    from .models.medication import Medication, MedicationSchedule, MedicationLog, MedicineInventory
    from .models.health import VitalBP, VitalBloodSugar, VitalWeight, VitalOxygen, DoctorVisit
    from .models.mood import MoodLog, BehavioralPattern
    from .models.activity import Activity, ActivitySchedule, ActivityLog
    from .models.donation import Donor, Donation
    from .models.volunteer import Volunteer, VolunteerSchedule
    from .models.game import CognitiveQuiz, QuizQuestion, QuizAttempt, MemoryGame, MemoryGameAttempt, DailyBrainScore
    from .models.face import FaceEmbedding, FaceRecognitionLog
    from .models.ai_conversation import AIConversation

    Base.metadata.create_all(bind=engine)

    try:
        from sqlalchemy import inspect, text
        inspector = inspect(engine)
        columns = [col['name'] for col in inspector.get_columns('users')]
        if 'resident_id' not in columns:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE users ADD COLUMN resident_id INTEGER REFERENCES residents(id)"))
                conn.commit()
    except Exception:
        pass
