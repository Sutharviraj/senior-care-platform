# સુદામા વૃધ્ધાશ્રમ, ડીસા — Senior Care Platform

A multilingual (Gujarati-first) web application for managing geriatric care in old age homes and NGOs. Built for **સુદામા વૃધ્ધાશ્રમ, ડીસા** (Sudama Old Age Home, Disa).

---

## Features

- **Resident Management** — Profiles, medical history, room allocation, admission/discharge
- **Medicine Reminder** — Scheduling, administration logging, missed dose alerts, inventory
- **Health Monitoring** — BP, Blood Sugar, Weight (BMI), SpO2, Temperature with trend charts
- **Gujarati AI Companion** — Voice conversations, storytelling, bhajans, LLM-powered chatbot
- **Brain Games** — Gujarati quizzes, memory games, cognitive assessments, daily scores
- **Mood Tracking** — Emoji-based logging, trends, behavioral pattern detection
- **Activity Planner** — Scheduling, reminders (walk, yoga, water, prayer), participation analytics
- **NGO Dashboard** — Analytics, donation management, volunteer coordination, reports
- **AI Features** — Face recognition, fall detection, emotion recognition, health risk prediction
- **Helpdesk** — Django-based ticket system for support requests

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite, Recharts |
| Backend | FastAPI (Python 3.11+), SQLAlchemy, JWT Auth |
| Database | SQLite (dev) / PostgreSQL (production) |
| Helpdesk | Django 5.2, Django REST Framework |
| AI/ML | Ollama (LLM), Whisper (ASR), Piper (TTS) |

## Project Structure

```
gujarati-senior-care/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── models/           # SQLAlchemy models (14 modules)
│   │   ├── routers/          # API route handlers (12 routers)
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── services/         # Business logic
│   │   ├── auth.py           # JWT authentication
│   │   ├── config.py         # Application configuration
│   │   ├── database.py       # Database setup
│   │   └── main.py           # FastAPI app entry point
│   ├── requirements.txt
│   ├── setup.py
│   ├── seed_data.py          # Demo data seeder
│   └── Dockerfile
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # Shared components
│   │   ├── contexts/         # Auth context
│   │   ├── pages/            # Page components (15 pages)
│   │   ├── services/         # API service layer
│   │   ├── types/            # TypeScript definitions
│   │   └── utils/            # Helper utilities
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── helpdesk/                 # Django helpdesk system
│   ├── helpdesk_project/     # Django project settings
│   ├── tickets/              # Tickets app
│   ├── manage.py
│   └── requirements.txt
├── nginx/                    # Nginx configuration
└── start.bat                 # Development launcher
```

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm

### Backend

```bash
cd gujarati-senior-care/backend
python -m venv venv
venv\Scripts\activate    # Windows
# source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd gujarati-senior-care/frontend
npm install
npm run dev
```

### Helpdesk

```bash
cd gujarati-senior-care/helpdesk
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8001
```

### All-in-One (Windows)

Double-click `start.bat` or run from terminal:

```bash
.\gujarati-senior-care\start.bat
```

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@seniorcare.com | admin123 |
| Staff | staff@seniorcare.com | staff123 |
| Resident | resident@seniorcare.com | res123 |

## URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| FastAPI | http://localhost:8000 |
| API Docs | http://localhost:8000/api/docs |
| Helpdesk | http://localhost:8001/api/helpdesk/ |
| Django Admin | http://localhost:8001/admin/ |

## SRS

See [`srs.md`](./srs.md) for the complete Software Requirements Specification.

## License

Private — સુદામા વૃધ્ધાશ્રમ, ડીસા
