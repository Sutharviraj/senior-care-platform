# સુદામા વૃધ્ધાશ્રમ, ડીસા — Senior Care Platform

## Software Requirements Specification

**Version:** 1.0  
**Status:** Final  
**Organization:** સુદામા વૃધ્ધાશ્રમ, ડીસા (Sudama Old Age Home, Disa)  
**Primary Language:** Gujarati (Multilingual Support: Hindi, English)

---

### 1. Executive Summary

The **Gujarati Senior Care Platform** is a multilingual (Gujarati-first) web application for managing geriatric care in old age homes and NGOs. It integrates resident management, medication reminders, health monitoring, a Gujarati AI companion, cognitive games, mood tracking, activity planning, and an NGO admin dashboard with donation and volunteer management.

The platform bridges the technology adoption gap for Gujarati-speaking seniors while providing care homes with data-driven insights.

---

### 2. Problem Statement

- **Administrative Fragmentation** — Paper-based or siloed digital records for resident data, medical history, and daily logs
- **Medication Non-Adherence** — 50-60% of seniors miss scheduled medications; no automated escalation
- **Health Monitoring Gaps** — Vital signs recorded irregularly with no trend analysis or early warning
- **Cognitive & Emotional Decline** — 40% of institutionalized seniors show depressive symptoms; no systematic tracking
- **Language Barriers** — Existing care apps are English-only; Gujarati seniors have <5% adoption
- **NGO Resource Constraints** — Limited budgets, ad-hoc donation/volunteer tracking, no analytics for donors

---

### 3. Stakeholders

| Stakeholder | Role | Key Needs |
|---|---|---|
| Residents (Seniors) | Primary beneficiary | Gujarati UI, health tracking, cognitive engagement, AI companionship |
| Care Home Staff | Primary operator | Easy record-keeping, reminders, reporting |
| NGO Administrators | System owner | Dashboard, analytics, donation/volunteer management |
| Medical Professionals | Clinical user | Health records, trend analytics |
| Donors | Funding source | Transparency, impact reports |

---

### 4. Functional Modules

#### Module 1: Resident Management
- Profile CRUD with photo, demographics, emergency contacts
- Medical history (conditions, allergies, immunizations, surgeries)
- Room/bed allocation, admission/discharge tracking
- Staff notes and incident reports
- Multi-field search and CSV import/export

#### Module 2: Medicine Reminder System
- Medication scheduling with dosage, frequency, route, duration
- Daily reminder tracking with Gujarati voice reminders
- Administration logging by staff
- Missed dose alerts with supervisor escalation
- Medicine inventory with stock tracking and expiry alerts

#### Module 3: Health Monitoring
- Vital signs: BP, Blood Sugar, Weight (BMI), SpO2, Temperature
- Doctor visit history
- Health trend charts (7/30/90 day views)
- Printable health summary PDFs

#### Module 4: Gujarati AI Companion
- Gujarati voice conversations (ASR + TTS)
- Storytelling engine (folk tales, mythological stories)
- Bhajan recommendation and playback
- LLM-powered Gujarati chatbot with contextual memory
- Senior-friendly UI (large font, voice input preferred)

#### Module 5: Memory & Brain Games
- Gujarati quiz system (culture, history, general knowledge)
- Memory matching games with Gujarati themes
- Cognitive assessment (MMSE-adapted)
- Daily brain activity score with streaks
- Adaptive difficulty (5 levels)
- Word games, number puzzles, Sudoku

#### Module 6: Mood Tracking
- Emoji-based daily mood logging (5-point scale, Gujarati labels)
- Mood reason annotation (text/voice)
- Emotion trend visualization (calendar, charts)
- Behavioral pattern detection
- Staff alerts for sustained mood decline

#### Module 7: Daily Activity Planner
- Activity scheduling (individual or group)
- Walking, yoga/exercise, water intake reminders
- Prayer/meditation reminders
- Activity completion logging
- Participation analytics

#### Module 8: NGO Admin Dashboard
- Resident overview (counts, occupancy, demographics)
- Health analytics dashboard
- Donation management (donors, receipts, 80G)
- Volunteer management (registration, scheduling, hours)
- Activity and attendance reports
- Exportable compliance reports

#### Module 9: AI Features
- Face recognition for resident/staff identification
- Fall detection (real-time camera-based with staff alerts)
- Emotion recognition
- Health risk prediction (ML-based)
- AI wellness recommendations

---

### 5. Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-1 | Page Load | <2s desktop, <3s mobile |
| NFR-2 | API Response | <500ms (p95) for reads |
| NFR-3 | Availability | 99.5% uptime |
| NFR-4 | Security | MFA for admin, AES-256 at rest, TLS 1.3 |
| NFR-5 | Privacy | AI processing on local server; no cloud transmission of face data |
| NFR-6 | Accessibility | WCAG 2.1 AA |
| NFR-7 | Multilingual | Full Gujarati UI, Hindi/English toggle |
| NFR-8 | Data Locality | All data stored within India |
| NFR-9 | Audit Trail | Immutable logs for 7 years |
| NFR-10 | Cost Efficiency | Monthly infra <Rs. 50,000 for 500 residents |

---

### 6. User Roles & Permissions

| Role | Access Level |
|---|---|
| System Admin | Full CRUD across all modules |
| NGO Admin | Facility-wide management, reports, donor/volunteer mgmt |
| Medical Staff | Health records, vitals, medication administration |
| Care Staff | Daily care tasks, medication logging, activity tracking |
| Volunteer Coordinator | Volunteer scheduling and management |
| Volunteer | View schedules, log hours |
| Donor | Limited view reports |
| Resident | AI companion, games, mood log, view own health data |

---

### 7. Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Vite, Recharts |
| **Backend** | FastAPI (Python 3.11+), SQLAlchemy, JWT Auth |
| **Database** | SQLite (dev) / PostgreSQL (production) |
| **Helpdesk** | Django 5.2, Django REST Framework |
| **AI/ML** | Ollama (LLM), Whisper (ASR), Piper (TTS), Face Recognition |
| **Infrastructure** | Docker, Nginx |

---

### 8. API Overview

RESTful API under `/api/` with endpoints for:
- Auth (login, resident PIN login, JWT refresh)
- Residents, rooms, medical history
- Medications, schedules, administration logs
- Health vitals, doctor visits, trends
- AI companion chat, stories, bhajans
- Brain games, quizzes, cognitive assessments
- Mood logging and analytics
- Activities, schedules, participation
- Donations, volunteers, attendance
- Dashboard analytics
- Face recognition, fall detection, emotion logs
- Reports and data export

Full API documentation available at `/api/docs` (Swagger UI) when running the backend.

---

### 9. Development Roadmap

| Phase | Duration | Focus |
|---|---|---|
| Phase 1 | Months 1-3 | Core platform: auth, resident CRUD, medication, health vitals |
| Phase 2 | Months 4-6 | AI companion, brain games, mood tracking, activity planner |
| Phase 3 | Months 7-9 | Face recognition, fall detection, admin dashboard, donations, volunteers |
| Phase 4 | Months 10-12 | Performance optimization, security audit, multi-facility support, pilot deployment |

---

*End of Document*  
*Prepared for: સુદામા વૃધ્ધાશ્રમ, ડીસા*  
*Version 1.0 | June 2026*
