from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .config import settings
from .database import init_db
from seed_data import seed_database
from .routers import (
    auth, residents, medications, health, ai_companion,
    games, mood, activities, dashboard, donations, volunteers,
    face_recognition,
)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(residents.router)
app.include_router(medications.router)
app.include_router(health.router)
app.include_router(ai_companion.router)
app.include_router(games.router)
app.include_router(mood.router)
app.include_router(activities.router)
app.include_router(dashboard.router)
app.include_router(donations.router)
app.include_router(volunteers.router)
app.include_router(face_recognition.router)


@app.on_event("startup")
def on_startup():
    init_db()
    seed_database()


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "app": settings.APP_NAME, "version": settings.VERSION}


@app.get("/api/config")
def get_config():
    return {
        "ollama_available": settings.OLLAMA_BASE_URL is not None,
        "camera_index": settings.CAMERA_INDEX,
        "debug": settings.DEBUG,
    }
