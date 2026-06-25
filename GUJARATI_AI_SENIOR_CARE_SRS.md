# Gujarati AI Companion & Senior Care Platform
## Complete Software Requirements Specification & Technical Blueprint

---

**Document Version:** 2.0  
**Status:** Final Draft  
**Prepared For:** SSIP Startup Submission, NGO Demonstration, Academic Project, Investor Presentation  
**Target Users:** Old Age Homes, Senior Care Centers, NGOs, Geriatric Care Facilities  
**Primary Language:** Gujarati (Multilingual Support: Hindi, English)

---

# A. Executive Summary

The **Gujarati AI Companion & Senior Care Platform** is a comprehensive, multilingual (Gujarati-first) web application designed to transform geriatric care administration and senior citizen well-being in old age homes, NGOs, and senior care centers across Gujarat and India.

The platform addresses critical gaps in elderly care through nine integrated modules: Resident Management, Medicine Reminder System, Health Monitoring, Gujarati AI Companion, Memory & Brain Games, Mood Tracking, Daily Activity Planner, NGO Admin Dashboard, and Advanced AI Features (Face Recognition, Fall Detection, Emotion Recognition, Health Risk Prediction).

By combining administrative efficiency tools with culturally-aware AI-powered companion features in Gujarati, the platform bridges the technology adoption gap among Gujarati-speaking seniors while providing care homes with data-driven insights for improved decision-making. The solution leverages open-source technologies, edge AI, and privacy-first architecture to deliver enterprise-grade capabilities at NGO-accessible costs.

**Key Value Proposition:** Culturally competent care technology that respects linguistic identity, enables dignity in aging, and transforms reactive care into predictive, personalized wellness management.

---

# B. Problem Statement

## Current Challenges in Senior Care

### 1. Administrative Fragmentation
- **95%** of old age homes in Gujarat operate with paper-based or basic digital records
- Resident data, medical history, and daily logs exist in silos — no unified view
- Staff spend **3-4 hours daily** on manual documentation per 20 residents

### 2. Medication Non-Adherence
- **50-60%** of seniors in institutional care miss scheduled medications
- Manual pill tracking leads to errors; no automated escalation for missed doses
- Medicine inventory mismanagement causes stockouts of critical geriatric medications

### 3. Health Monitoring Gaps
- Vital signs (BP, Sugar, Weight, Oxygen) recorded irregularly — no trend analysis
- Doctor visit histories are unstructured, leading to repeat diagnostics
- No early warning system for deteriorating health conditions

### 4. Cognitive & Emotional Decline
- **40%** of institutionalized seniors show depressive symptoms
- Limited access to culturally relevant mental stimulation activities
- No systematic mood or cognitive tracking to detect decline early

### 5. Language & Technology Barriers
- Most existing senior care apps are English-only
- Gujarati seniors exhibit low digital literacy — adoption of English apps < 5%
- Voice interfaces in Gujarati are practically nonexistent in care settings

### 6. Resource Constraints for NGOs
- Limited budgets prevent adoption of expensive enterprise care platforms
- Donation tracking and volunteer management remain ad-hoc
- No analytics capabilities to demonstrate impact to donors and regulators

## Opportunity

Gujarat has **1,200+ registered old age homes** serving **45,000+ residents**. With India's 60+ population projected to reach **340 million by 2050**, the demand for culturally competent, technology-enabled senior care solutions represents a significant social impact and market opportunity.

---

# C. Stakeholder Analysis

| Stakeholder | Role | Needs | Pain Points | Success Metrics |
|-------------|------|-------|-------------|-----------------|
| **Residents (Senior Citizens)** | Primary beneficiary | Gujarati-friendly interface, health tracking, cognitive engagement, companionship | Boredom, isolation, language barriers, health anxiety | Active daily usage, improved mood scores, medication adherence |
| **Care Home Staff** | Primary operator | Easy record-keeping, reminders, reporting, activity management | Paperwork burden, missed medications, lack of health insights | Time savings, reduced errors, comprehensive records |
| **NGO Administrators** | System owner | Dashboard, analytics, resource management, donor reporting | Lack of data, fundraising difficulty, volunteer coordination | Impact metrics, donor engagement, operational efficiency |
| **Medical Professionals** | Clinical user | Health records, trend analytics, visit history | Fragmented data, lack of longitudinal view | Complete health profiles, trend identification |
| **Family Members (limited)** | Secondary viewer | Resident well-being updates (opt-in) | Lack of visibility into resident life | Regular updates, satisfaction scores |
| **Donors / Sponsors** | Funding source | Transparency, impact reports, utilization metrics | No visibility into how contributions are used | Regular impact reports, data-backed outcomes |
| **Regulatory Bodies** | Oversight | Compliance with senior care standards | Manual audits, non-standardized reporting | Audit-ready digital records, compliance reports |
| **IT / Implementation Partner** | Technical operator | Deployment, maintenance, training | System complexity, custom requirements | Uptime, user adoption, support tickets |

---

# D. Functional Requirements

## FR-1: Resident Management Module

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-1.1 | Resident Profile CRUD | P0 | Create, read, update, archive resident profiles with photo, demographics, emergency contacts |
| FR-1.2 | Medical History Records | P0 | Chronic conditions, allergies, past surgeries, current medications, immunization records |
| FR-1.3 | Room Allocation | P0 | Room/bed assignment, floor/wing tracking, room transfer history, roommate preferences |
| FR-1.4 | Admission Records | P0 | Admission date, intake assessment, referral source, legal guardian info, fee structure |
| FR-1.5 | Staff Notes Log | P1 | Daily shift notes, incident reports, observations with timestamps and staff attribution |
| FR-1.6 | Document Management | P1 | Upload/store scanned documents (ID proof, medical reports, admission forms) |
| FR-1.7 | Resident Search | P0 | Multi-field search with filters (name, room, condition, admission date) |
| FR-1.8 | Bulk Import/Export | P2 | CSV import/export for resident data migration |

## FR-2: Medicine Reminder System

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-2.1 | Medication Scheduling | P0 | Create medication schedules with drug name, dosage, frequency, time, route, duration |
| FR-2.2 | Daily Reminder Tracking | P0 | Push/display reminders at scheduled times; Gujarati voice reminders |
| FR-2.3 | Administered Logging | P0 | Staff logs medication administration with timestamp and dosage confirmation |
| FR-2.4 | Missed Dose Reports | P0 | Alert generation for missed doses; escalation to supervisor if >2 consecutive misses |
| FR-2.5 | Medicine Inventory | P1 | Stock tracking, reorder levels, expiry date alerts, supplier management |
| FR-2.6 | PRN (As Needed) Tracking | P1 | Track on-demand medication usage with reason logging |
| FR-2.7 | Interaction Checker | P2 | Basic drug-drug interaction warnings based on active prescriptions |

## FR-3: Health Monitoring

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-3.1 | BP Tracking | P0 | Systolic/Diastolic/HR logging with date-time; manual or device import |
| FR-3.2 | Blood Sugar Tracking | P0 | Fasting/Post-meal/HbA1c logging with contextual tags |
| FR-3.3 | Weight Tracking | P0 | Daily/weekly weight log with BMI calculation |
| FR-3.4 | Oxygen Level (SpO2) | P0 | Pulse oximeter readings with heart rate correlation |
| FR-3.5 | Temperature Tracking | P1 | Body temperature logging |
| FR-3.6 | Doctor Visit History | P0 | Visit date, doctor details, diagnosis, prescriptions, follow-up schedule |
| FR-3.7 | Health Trend Analytics | P0 | Visual trend charts (7/30/90 day); abnormal pattern detection |
| FR-3.8 | Health Reports PDF | P1 | Generate printable health summary reports |

## FR-4: Gujarati AI Companion

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-4.1 | Gujarati Voice Conversations | P0 | ASR (Speech-to-Text) in Gujarati; TTS (Text-to-Speech) in Gujarati |
| FR-4.2 | Storytelling Engine | P0 | Gujarati folk tales, mythological stories, historical narratives with audio |
| FR-4.3 | Bhajan Recommendation | P1 | Categorized bhajan library; mood-based recommendation; YouTube/audio integration |
| FR-4.4 | Daily Motivation | P1 | Gujarati motivational quotes, philosophical snippets, positive affirmations |
| FR-4.5 | Senior-Friendly Chatbot | P0 | LLM-powered Gujarati chatbot; large font, simple UI, voice input preferred |
| FR-4.6 | Contextual Memory | P1 | Chatbot remembers resident name, preferences, recent conversations |
| FR-4.7 | Information Query | P1 | Answers questions about medications (schedule), activities, facility info |
| FR-4.8 | Multi-Turn Dialogue | P0 | Natural conversation flow; handles interruptions, rephrasing, slow speech |

## FR-5: Memory & Brain Games

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-5.1 | Gujarati Quiz System | P0 | Multiple-choice quizzes on Gujarati culture, history, general knowledge |
| FR-5.2 | Memory Matching Games | P0 | Card-flip matching with Gujarati themes (folk art, monuments, leaders) |
| FR-5.3 | Cognitive Assessment | P0 | Mini-Mental State Examination (MMSE) adapted; regular cognitive scoring |
| FR-5.4 | Difficulty Progression | P0 | Adaptive difficulty based on performance; 5 levels from easy to expert |
| FR-5.5 | Daily Brain Activity Score | P0 | Daily engagement score (0-100); streaks; weekly comparisons |
| FR-5.6 | Word Games | P1 | Gujarati word search, crossword puzzles, anagram games |
| FR-5.7 | Number Games | P1 | Simple math puzzles, Sudoku (Gujarati numbered) |
| FR-5.8 | Cognitive Decline Alerts | P1 | Flag sustained score drops for staff review |

## FR-6: Mood Tracking

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-6.1 | Daily Mood Logging | P0 | Emoji-based mood selection (5-point scale); Gujarati labels |
| FR-6.2 | Mood Reason Annotation | P1 | Optional text/voice note explaining mood reason |
| FR-6.3 | Emotion Trend Visualization | P0 | Weekly/monthly mood calendar; mood distribution charts |
| FR-6.4 | Psychological Wellness Reports | P1 | Automated reports correlating mood with activities, health, sleep |
| FR-6.5 | Behavioral Pattern Detection | P1 | Identify patterns (e.g., always low mood on Sundays); flag anomalies |
| FR-6.6 | Staff Alert for Decline | P0 | Real-time notification if mood drops below threshold for 3+ consecutive days |
| FR-6.7 | Group Mood Analytics | P1 | Aggregate mood trends at facility level for wellness program evaluation |

## FR-7: Daily Activity Planner

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-7.1 | Activity Scheduling | P0 | Create daily/weekly routines; assign to individuals or groups |
| FR-7.2 | Walking Reminders | P0 | Customizable walk reminders with duration target; Gujarati voice nudge |
| FR-7.3 | Yoga/Exercise Reminders | P0 | Chair yoga, stretching routines with video guides in Gujarati |
| FR-7.4 | Water Intake Reminders | P0 | Hydration tracking; hourly reminders during waking hours |
| FR-7.5 | Prayer/Meditation Reminders | P1 | Custom prayer timings; Gujarati bhajan/slokas at scheduled times |
| FR-7.6 | Activity Completion Logging | P0 | Mark activities as done; staff override capability |
| FR-7.7 | Activity Analytics | P1 | Participation rates, most popular activities, optimal timing insights |
| FR-7.8 | Adaptive Scheduling | P2 | AI suggests optimal activity timing based on resident historical engagement |

## FR-8: NGO Admin Dashboard

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-8.1 | Resident Overview Dashboard | P0 | Total residents, admissions/discharges, occupancy rate, demographics |
| FR-8.2 | Health Analytics Dashboard | P0 | Aggregate health metrics, common conditions, improvement trends |
| FR-8.3 | Donation Management | P0 | Donor records, donation tracking, receipt generation, fund utilization reports |
| FR-8.4 | Volunteer Management | P0 | Volunteer registration, scheduling, hours tracking, skill inventory |
| FR-8.5 | Attendance Reports | P0 | Staff attendance, volunteer attendance, resident activity participation |
| FR-8.6 | Activity Reports | P0 | Activity completion rates, popular activities, engagement scores by demographic |
| FR-8.7 | Financial Reports | P1 | Fee collection, expenses, budget vs actual, fund utilization |
| FR-8.8 | Compliance Reports | P1 | Regulatory reporting templates, audit trail export |
| FR-8.9 | Custom Report Builder | P2 | Drag-and-drop report configuration with export (PDF/CSV) |
| FR-8.10 | Data Export & Backup | P1 | Scheduled automated backups, one-click export for audit |

## FR-9: Advanced AI Features

| ID | Requirement | Priority | Description |
|----|-------------|----------|-------------|
| FR-9.1 | Face Recognition | P0 | Resident identification for attendance; staff identification for access control |
| FR-9.2 | Fall Detection (Camera) | P0 | Real-time fall detection using CCTV feeds; instant staff alert with location |
| FR-9.3 | Emotion Recognition | P1 | Real-time emotion classification (happy, sad, confused, distressed, neutral) |
| FR-9.4 | Health Risk Prediction | P1 | ML models predict fall risk, hospitalization risk, cognitive decline risk |
| FR-9.5 | AI Wellness Recommendations | P1 | Personalized activity, social interaction, and exercise suggestions |
| FR-9.6 | Voice Biometrics | P2 | Voice-based resident identification for the AI companion |
| FR-9.7 | Sleep Pattern Analysis | P2 | Non-intrusive sleep monitoring via ambient sensors (optional hardware) |

# E. Non-Functional Requirements

| ID | Requirement | Target | Measurement |
|----|-------------|--------|-------------|
| NFR-1 | Performance - Page Load | < 2 seconds (desktop), < 3 seconds (mobile) | Lighthouse/WebPageTest |
| NFR-2 | Performance - API Response | < 500ms (p95) for read, < 2s for AI endpoints | APM monitoring |
| NFR-3 | Availability | 99.5% uptime (excluding planned maintenance) | Uptime monitoring |
| NFR-4 | Scalability | Support 10,000 concurrent users, 500 concurrent AI sessions | Load testing |
| NFR-5 | Concurrent Residents | 50,000 resident profiles per deployment | Database stress test |
| NFR-6 | Data Locality | All resident data stored within India | Compliance audit |
| NFR-7 | Offline Support | Core functionality available with < 30 min cached data | Offline simulation |
| NFR-8 | Gujarati ASR Accuracy | > 85% WER for clear speech, > 75% moderate accent | ASR benchmark |
| NFR-9 | Gujarati TTS Naturalness | > 4.0/5.0 Mean Opinion Score | MOS testing |
| NFR-10 | Face Recognition Accuracy | > 98% identification rate (controlled lighting) | Confusion matrix |
| NFR-11 | Fall Detection Latency | < 500ms from event to alert | End-to-end timing |
| NFR-12 | Security - Authentication | MFA for admin roles | OWASP compliance |
| NFR-13 | Security - Data Encryption | AES-256 at rest, TLS 1.3 in transit | Encryption audit |
| NFR-14 | Privacy | AI processing on edge/local server only | Privacy audit |
| NFR-15 | Accessibility | WCAG 2.1 AA compliance | Accessibility audit |
| NFR-16 | Multilingual | Full Gujarati UI, Hindi/English toggle | i18n coverage check |
| NFR-17 | Maintainability | < 4h hotfix, < 2w major release | Release cycle |
| NFR-18 | Audit Trail | Immutable log for 7 years | Log analysis |
| NFR-19 | Backup | Automated daily, point-in-time recovery (7 days) | Restore test |
| NFR-20 | Cost Efficiency | Monthly infra < Rs. 50,000 for 500 residents | Cost analysis |

---

# F. User Roles and Permissions

## Role Hierarchy

SYSTEM ADMIN (Super Admin)
  NGO ADMIN (Facility Administrator)
    MEDICAL STAFF (Doctor, Nurse)
      CARE STAFF (Caregiver, Attendant)
    VOLUNTEER COORDINATOR
      VOLUNTEER
    DONOR (Viewer - limited)
  RESIDENT (End User)

## Permission Summary

Module | Sys Admin | NGO Admin | Medical | Care Staff | Vol Coord | Volunteer | Donor | Resident
-------|:--------:|:---------:|:-------:|:----------:|:---------:|:---------:|:-----:|:--------:
Resident Profile CRUD | CRUD | CRUD | RU | R | R | - | - | -
Medical History | CRUD | CRUD | CRUD | R | - | - | - | R(own)
Room Allocation | CRUD | CRUD | - | - | - | - | - | -
Medication Schedule | CRUD | CRUD | CRU | R | - | - | - | R(own)
Medication Admin | - | R | CRU | CRU | - | - | - | -
Record Vitals | CRUD | R | CRU | CRU | - | - | - | -
Health Trends | CRUD | CRUD | CRUD | R | - | - | - | R(own)
AI Companion | - | - | - | - | - | - | - | CR
Brain Games | - | - | - | - | - | - | - | CR
Mood Log | - | - | - | - | - | - | - | CR
Mood Trends | R | R | R | R | - | - | - | R(own)
Activity Schedules | CRUD | CRUD | - | RU | CRUD | RU | - | -
Donation Mgmt | CRUD | CRUD | - | - | - | - | - | -
Volunteer Mgmt | CRUD | CRUD | - | - | CRUD | R | - | -
AI Features Config | CRUD | CRU | - | - | - | - | - | -
Reports Export | CRUD | CRUD | R | R | R | - | R(lim) | -

*C=Create, R=Read, U=Update, D=Delete*

---

# G. Complete Database Schema

## Entity-Relationship (Core Tables)

The database consists of 40+ tables organized into 18 groups:

1. **organizations** - Facility/NGO registration and settings
2. **users** - Staff, admin, volunteer, and resident accounts with role-based access
3. **residents** - Central entity with demographics, admission, and discharge tracking
4. **Facility Layout** - floors -> wings -> rooms -> beds (hierarchical)
5. **Medical History** - conditions (ICD-11 coded), allergies, immunizations, surgeries
6. **Medication Management** - medications catalog, inventory with batch/expiry, schedules, administration logs, suppliers
7. **Health Monitoring** - vitals_bp, vitals_blood_sugar, vitals_weight (BMI generated), vitals_oxygen, vitals_temperature, doctor_visits
8. **AI Companion** - ai_conversations, ai_stories, story_listens, bhajans, bhajan_plays, daily_motivations
9. **Brain Games** - cognitive_quizzes, quiz_questions, quiz_attempts, memory_games, memory_game_attempts, cognitive_assessments, daily_brain_scores
10. **Mood Tracking** - mood_logs (5-point scale with emotion tags), behavioral_patterns
11. **Activity Planner** - activities, activity_schedules, activity_logs, water_intake
12. **Donations** - donors, donations (with 80G receipt support), donation_receipts
13. **Volunteers** - volunteers (skills array, availability JSONB), volunteer_schedules, volunteer_hours_log
14. **Staff Notes** - staff_notes (type, severity), incident_reports (with follow-up tracking)
15. **Attendance** - attendance (check-in/out, leave management)
16. **Notifications** - notifications (multi-lingual, voice-capable)
17. **Audit** - audit_logs (append-only, immutable)
18. **AI Features** - face_embeddings (pgvector 512-dim), face_recognition_logs, fall_detection_events, emotion_recognition_logs, health_risk_predictions, wellness_recommendations

Key schema decisions:
- UUID primary keys throughout for distributed compatibility
- JSONB for flexible/questionable schemas (quiz options, game configs, metadata)
- pgvector extension for face embedding cosine similarity search
- Generated column for BMI in vitals_weight
- ENUM types for constrained fields (validated at DB level)
- Array types (TEXT[], TIME[], INT[]) for multi-value fields
- Composite unique constraints where needed (e.g., daily_brain_scores per resident per date)
- Foreign keys with UUID REFERENCES for referential integrity
- Indexed columns on all foreign keys and frequently queried fields
- GiST/IVFFlat index on face_embeddings for vector similarity search
- Time-series optimization with clustered indexes on recorded_at columns

---

# H. ER Diagram Description

## Core Entity Relationships

The database follows a star-schema hybrid with **residents** as the central hub.

**Organizations (1) -- (N) Users, Residents, Rooms, Activities, Donors, Volunteers**

**Residents (1) -- (N) Medical Conditions, Allergies, Immunizations, Surgeries**
**Residents (1) -- (N) Medication Schedules -- Medication Logs**
**Residents (1) -- (N) Vitals (BP, Sugar, Weight, Oxygen, Temperature)**
**Residents (1) -- (N) Doctor Visits**
**Residents (1) -- (N) AI Conversations, Story Listens, Bhajan Plays**
**Residents (1) -- (N) Quiz Attempts, Game Attempts, Cognitive Assessments**
**Residents (1) -- (N) Daily Brain Scores, Mood Logs, Water Intake**
**Residents (1) -- (N) Face Embeddings, Health Risk Predictions**
**Residents (1) -- (N) Fall Detection Events, Emotion Recognition Logs**

Key design decisions:
1. Polymorphic bed assignment via beds.current_resident_id (O(1) lookup) + room_allocations (full history)
2. JSONB for flexible schemas (quiz options, game configs, metadata)
3. Time-series optimization in vitals tables with clustered recorded_at indexes
4. Soft deletes via is_active/status flags for audit compliance
5. pgvector extension for face embedding cosine similarity search
6. Generated column for BMI in vitals_weight
7. Append-only audit_logs with no update/delete capability


---

# I. API Endpoints

## Base URL: https://api.seniorcare.gujarat/v1

### Authentication
POST /auth/login - User login (email + password + MFA)
POST /auth/resident-login - Resident PIN-based login
POST /auth/refresh - Refresh JWT token
POST /auth/logout - Invalidate session
POST /auth/forgot-password - Send reset link
POST /auth/reset-password - Reset password with token
PUT /auth/change-password - Change current password
POST /auth/enable-mfa - Enable 2FA for admin accounts

### Resident Management
GET /residents - List all residents (paginated, filterable)
POST /residents - Create new resident profile
GET /residents/{id} - Get resident full profile
PUT /residents/{id} - Update resident profile
DELETE /residents/{id} - Soft-delete / archive resident
PATCH /residents/{id}/status - Update resident status
GET /residents/{id}/medical-history - Get medical history
POST /residents/{id}/medical-conditions - Add condition
POST /residents/{id}/allergies - Add allergy
POST /residents/{id}/immunizations - Add immunization
POST /residents/{id}/surgeries - Add surgery record
GET /residents/{id}/notes - Get staff notes
POST /residents/{id}/notes - Add staff note
GET /residents/search - Advanced search

### Room Management
GET /facility/floors, POST /facility/floors
GET /facility/wings, POST /facility/wings
GET /facility/rooms, POST /facility/rooms
GET /facility/beds, POST /facility/beds
POST /facility/allocate - Allocate resident to bed
POST /facility/transfer - Transfer resident
GET /facility/occupancy - Occupancy statistics

### Medicine Reminder
GET /medications - List medication catalog
POST /medications - Add medication
GET /medications/{id} - Get medication details
GET /residents/{id}/schedules - Get medication schedules
POST /residents/{id}/schedules - Create schedule
PUT /schedules/{id} - Update schedule
DELETE /schedules/{id} - Discontinue schedule
GET /residents/{id}/today-medications - Today meds
POST /medication-logs - Log administration
GET /medication-logs/missed - Missed doses report
GET /residents/{id}/adherence - Adherence rate

### Medicine Inventory
GET /inventory - List inventory
POST /inventory - Add inventory item
PUT /inventory/{id} - Update quantity
GET /inventory/low-stock - Low stock alerts
GET /inventory/expiring - Expiring medications
POST /inventory/restock - Record restock
GET /suppliers - List suppliers
POST /suppliers - Add supplier

### Health Monitoring
POST /residents/{id}/vitals/bp - Record BP
GET /residents/{id}/vitals/bp - BP history
POST /residents/{id}/vitals/sugar - Record sugar
GET /residents/{id}/vitals/sugar - Sugar history
POST /residents/{id}/vitals/weight - Record weight
GET /residents/{id}/vitals/weight - Weight history
POST /residents/{id}/vitals/oxygen - Record SpO2
GET /residents/{id}/vitals/oxygen - SpO2 history
POST /residents/{id}/vitals/temperature - Record temp
GET /residents/{id}/vitals/temperature - Temp history
GET /residents/{id}/vitals/summary - Latest vitals
GET /residents/{id}/vitals/trends - Trend data (7/30/90d)
POST /residents/{id}/doctor-visits - Log visit
GET /residents/{id}/doctor-visits - Visit history
GET /residents/{id}/health-report - PDF health report

### Gujarati AI Companion
POST /ai/chat - Send text message, get AI response
POST /ai/voice-chat - Upload audio, get voice response
POST /ai/speech-to-text - Gujarati audio to text
POST /ai/text-to-speech - Gujarati text to audio
GET /ai/stories - List stories (category, difficulty)
GET /ai/stories/{id} - Get story content
POST /ai/stories/{id}/play - Log story listen
GET /ai/bhajans - List bhajans (mood filter)
GET /ai/bhajans/{id} - Get bhajan details
POST /ai/bhajans/{id}/play - Log bhajan play
GET /ai/motivations - Get daily motivation
GET /ai/conversations/{residentId} - Chat history
POST /ai/recommend-content - AI content recommendation

### Brain Games
GET /games/quizzes - List available quizzes
GET /games/quizzes/{id} - Get quiz questions
POST /games/quizzes/{id}/attempt - Submit attempt
GET /games/memory - List memory games
GET /games/memory/{id} - Get game config
POST /games/memory/{id}/attempt - Submit result
GET /games/cognitive-assessments/{residentId} - History
POST /games/cognitive-assessments/{residentId} - Run assessment
GET /games/daily-score/{residentId} - Daily brain score
GET /games/leaderboard - Gamification leaderboard

### Mood Tracking
POST /residents/{id}/mood - Log mood entry
GET /residents/{id}/mood - Mood history
GET /residents/{id}/mood/trends - Trend analysis
GET /residents/{id}/mood/calendar - Calendar view
GET /residents/{id}/wellness-report - Wellness report
GET /analytics/mood/group - Aggregate mood analytics

### Activity Planner
GET /activities - List activities
POST /activities - Create activity template
GET /activities/schedules - Get schedules
POST /activities/schedules - Create schedule
PUT /activities/schedules/{id} - Update schedule
DELETE /activities/schedules/{id} - Remove schedule
POST /activities/log - Log activity completion
GET /activities/report - Participation report
GET /residents/{id}/today-plan - Daily plan
POST /residents/{id}/water-intake - Log water

### Admin Dashboard
GET /dashboard/overview - Facility overview
GET /dashboard/health-analytics - Health analytics
GET /dashboard/occupancy - Occupancy trends
GET /dashboard/activity - Activity metrics
GET /dashboard/mood-analytics - Mood trends
GET /dashboard/cognitive - Cognitive health overview

### Donation Management
GET /donors, POST /donors, GET /donors/{id}, PUT /donors/{id}
GET /donations, POST /donations, GET /donations/{id}
POST /donations/{id}/receipt - Generate receipt
GET /donations/summary - Summary report
GET /donations/export - Export records

### Volunteer Management
GET /volunteers, POST /volunteers
GET /volunteers/{id}, PUT /volunteers/{id}
GET /volunteers/{id}/schedules, POST /volunteers/{id}/schedules
POST /volunteers/check-in, POST /volunteers/check-out
GET /volunteers/hours-report - Hours report

### Attendance & Advanced AI
POST /attendance/check-in, POST /attendance/check-out
GET /attendance/staff/{userId}, GET /attendance/report
POST /ai/face/register, POST /ai/face/recognize
GET /ai/face/logs, POST /ai/fall-detection/event
GET /ai/fall-detection/logs
POST /ai/fall-detection/{id}/verify
GET /ai/emotion/{residentId}
GET /ai/health-risk/{residentId}
POST /ai/health-risk/predict
GET /ai/recommendations/{residentId}
POST /ai/recommendations/{id}/implement

### Reports & Export
GET /reports/resident-summary
GET /reports/health-summary
GET /reports/medication-adherence
GET /reports/activity-participation
GET /reports/mood-analysis
GET /reports/donation-summary
GET /reports/volunteer-hours
GET /reports/compliance
POST /reports/custom - Custom report builder
GET /reports/export/{reportId} - Download report

### System Administration
GET /admin/users, POST /admin/users
PUT /admin/users/{id}, DELETE /admin/users/{id}
GET /admin/audit-logs, GET /admin/backup
GET /admin/system-health, POST /admin/settings

---

# J. UI Wireframe Descriptions

## Design Principles
- Gujarati-First: All primary UI in Gujarati, secondary toggle for Hindi/English
- Senior-Friendly: Minimum 18px font, high contrast (WCAG AAA), 48px touch targets
- Simplified Navigation: Max 5 nav items, breadcrumb, persistent back button
- Voice-First: Voice input on every screen, prominent mic icon
- Consistent Layout: Fixed header, sidebar nav, content area

## Key Screens

### Screen 1: Resident Login (Kiosk)
Large facility logo, resident photo grid (tap face to log in using face recognition), alternative 4-digit PIN pad, Gujarati instructions, warm saffron/cream palette. Audio instructions on load.

### Screen 2: Resident Home Dashboard
Gujarati greeting with name, date/time, large microphone CTA, 3x2 quick status cards: Today's Medicine, My Mood, Today's Activity, Brain Exercise, Listen to Story, Listen to Bhajan. More button for full menu.

### Screen 3: AI Companion Chat
Gujarati Companion header with wave icon, chat message area (white/saffron bubbles), persistent floating mic with pulsing animation, voice waveform visualization, quick action chips (Tell story, Play bhajan, Motivate me, Tell joke), audio playback bar with speed control.

### Screen 4: Health Dashboard (Medical Staff)
Resident selector with photo, vital signs summary bar (color-coded), 4 tabbed trend charts (BP line, Sugar scatter, Weight line+BMI, SpO2 with threshold), Record Reading button, doctor visit list, PDF report generation.

### Screen 5: Medicine Reminder Dashboard
Time-based timeline (highlighted current time), medication cards with status, Administer button with confirmation, missed dose red alert banner, tabs: Today/Week/Missed, inventory widget sidebar.

### Screen 6: Brain Games Center
Daily Brain Score circular gauge (0-100) with streak fire, 3-column game cards (Gujarati Quiz, Memory Match, Word Puzzles) with difficulty stars and personal best, quiz screen with large Gujarati text and oversized buttons, cognitive assessment history chart.

### Screen 7: Mood Tracker
5 emoji faces (Very Happy to Very Sad), optional reason annotation (text/voice), monthly mood calendar (green-red gradient), 7/30 day trend line chart, pattern insights, staff alert section for declining residents.

### Screen 8: Daily Activity Planner
Timeline view of today's schedule with icons and completion checkboxes, water intake tracker (8 glass target), weekly activity heatmap, reminder settings with voice nudge preferences.

### Screen 9: NGO Admin Dashboard
Top stats bar (residents, occupancy, activities, missed meds), 8 draggable analytics widgets (demographics, health, admissions, activity, mood, cognitive, donations, volunteer hours), alert panel sidebar, quick actions floating bar.

### Screen 10: Donation Management
Summary cards (total received, this month, top donor, pending receipts), donation table with filters, Record Donation modal with auto-receipt, 80G checkbox, donor management tab, export functionality.

### Screen 11: Volunteer Management
Volunteer list with photo/skills/status, weekly schedule calendar, check-in/out status board, skill inventory matrix, public registration form.

### Screen 12: Facility Layout View
Interactive floor plan: floor tabs, room cards with bed icons, color-coded (green=available, red=occupied, yellow=maintenance), click for resident quick-view popup, drag-and-drop transfer (admin), statistics sidebar.


---

# K. AI Architecture

## Overall AI System Architecture

The AI system follows a **hybrid edge + cloud architecture**:

**Client Layer**: Web App (React PWA), Staff Tablets, Resident Kiosks, CCTV Cameras
  | HTTPS / WebSockets / RTSP
**Gateway Layer**: Nginx (Reverse Proxy) + Kong API Gateway + WAF (ModSecurity) + Rate Limiter
  |
**Application Layer**: Core Services (Residents, Medications, Health, Activities, Donations, Volunteers)
                     AI Services (ASR/TTS, LLM Chat, Face Rec, Fall Det, Emotion, Risk Pred)
                     Media Services (FFmpeg, Audio/Video Processing)
                     Message Queue (RabbitMQ) + Celery Workers
  |
**Data Layer**: PostgreSQL 16 + pgvector | Redis Cache | MinIO S3 Storage | Milvus Vector DB
  |
**Inference Layer**:
  - **Edge (NVIDIA Jetson Orin)**: Face Recognition (real-time), Fall Detection (YOLOv8+TensorRT), ASR (Whisper CTranslate2), Emotion Recognition
  - **Cloud GPU Server**: LLM (Mistral 7B via vLLM), TTS (Bark/Coqui), Risk Prediction (XGBoost), Batch Training

## AI Component Pipelines

### 1. Gujarati Speech Pipeline
User Speech (Gujarati) -> Silero VAD -> Whisper (Gujarati fine-tuned ASR) -> Text -> LLM Orchestrator (Intent Detection + Context Management + RAG over knowledge base) -> Story DB / Bhajan DB / LLM Response -> Coqui TTS (Gujarati fine-tuned) -> Audio Playback

### 2. Computer Vision Pipeline
Camera Feed (RTSP) -> OpenCV Frame Extraction (15->1 FPS face, 5 FPS fall) -> MTCNN Face Detection -> ArcFace Embedding -> Milvus Vector Search -> Identity Match
  -> YOLOv8 Fall Detection -> MoveNet Pose Estimation -> SVM Fall Classifier -> Alert Trigger
  -> DeepFace Emotion Recognition -> Mood Log Correlation

### 3. Health Risk Prediction
Feature Engineering: Vitals trends + Medication adherence + Mood patterns + Activity engagement + Demographics
  -> Feature Vector (64-dim)
  -> Ensemble Model (XGBoost + LightGBM)
  -> Risk Score + Contributing Factors + Recommendations

### 4. RAG for Info Queries
Resident Query -> Multilingual-e5-small Encoder -> Milvus Vector Search (Knowledge Base + Resident Schedule + Facility FAQ) -> Top-K Retrieval -> LLM Augmented Generation with Guardrails -> Gujarati Response

---

# L. Machine Learning Models

## Model Inventory

| Model | Architecture | Framework | Input | Output | Latency | Hardware |
|-------|-------------|-----------|-------|--------|---------|----------|
| Gujarati ASR | Whisper Small (fine-tuned) | CTranslate2 | 16kHz audio 30s | Gujarati text | < 1.5s | Jetson Orin |
| Gujarati TTS | Bark/Coqui (fine-tuned) | ONNX | Gujarati text | 24kHz audio | < 2s/100chars | Jetson Orin |
| LLM Chat | Mistral 7B (QLoRA) | vLLM/llama.cpp | Gujarati text 8K ctx | Gujarati text | < 3s streaming | A10G/RTX4090 |
| Face Detection | MTCNN/RetinaFace | ONNX Runtime | 320x320 image | Bounding boxes | < 50ms | Jetson Nano |
| Face Recognition | ArcFace ResNet-100 | ONNX Runtime | 112x112 face | 512-dim embedding | < 30ms | Jetson Nano |
| Fall Detection | YOLOv8 + Pose | TensorRT | 320x320 video | Box + probability | < 100ms | Jetson Orin |
| Emotion Rec | FER+/EfficientNet-B0 | ONNX Runtime | 48x48 face | 7 emotions | < 20ms | Jetson Orin |
| Health Risk | XGBoost + LightGBM | Treelite/ONNX | 64-dim vector | Risk score + level | < 10ms | CPU |
| Cognitive Decline | LSTM + Attention | PyTorch | 30d time-series | Decline probability | < 50ms | CPU |
| Mood Pattern | Prophet + Isolation Forest | scikit-learn | Mood time-series | Anomaly score | < 100ms | CPU |
| Recommendation | BERT + Collaborative Filter | ONNX | Profile + history | Top-5 recs | < 200ms | CPU |

## Training Data

| Model | Data Source | Size | Metric | Target |
|-------|-------------|------|--------|--------|
| Gujarati ASR | IndicWav2Vec, ULCA, 500hr custom senior speech | 1500+ hrs | WER | < 15% |
| Gujarati TTS | 50hr professional + 20hr senior voice | 70 hrs | MOS | > 4.0/5.0 |
| LLM | Gujarati LAION, OSCAR, 50K care conversations | 2M+ samples | Perplexity | < 8 |
| Face Rec | 500 residents x 20 photos + CASIA-WebFace | 10K+500K | TAR@FAR=0.001 | > 98% |
| Fall Detection | UP-Fall, Le2i Fall, 5K simulations | 50K+ videos | mAP@0.5 | > 95% |
| Emotion Rec | FER+, AffectNet, 10K senior faces | 500K+ | Accuracy | > 85% |
| Health Risk | NHANES, MIMIC-III, 5K synthetic | 150K records | AUC-ROC | > 0.85 |

## Edge Model Deployment (Jetson Orin Nano)
- Face Detection+Recognition: ONNX Runtime FP16, ~200MB, 30+ FPS
- Fall Detection: TensorRT FP16, ~500MB VRAM, 20+ FPS
- ASR (Whisper Small): CTranslate2 INT8, ~500MB, RTF < 0.3
- Emotion Recognition: ONNX FP16, ~50MB, 50+ FPS

## Cloud GPU Model Deployment
- LLM (Mistral 7B): vLLM 4-bit, ~6GB VRAM, 30+ tok/s
- TTS (Coqui): ONNX, ~2GB VRAM, ~2s/100chars
- Risk Models: Treelite/ONNX CPU, < 10ms

---

# M. Technology Stack

## Frontend
- Framework: React.js 18.x with TypeScript 5.x
- UI Library: Material-UI 5.x (WCAG compliant)
- State: Redux Toolkit + RTK Query
- Routing: React Router v6
- i18n: react-i18next + custom Gujarati plugin
- Charts: Recharts + D3.js
- Voice: Web Speech API + Custom Whisper WASM (offline)
- PWA: Workbox + Service Workers
- Build: Vite 5.x
- CSS: Tailwind CSS + MUI System
- Testing: Jest + React Testing Library + Cypress
- Design System: Storybook
- Font: Noto Sans Gujarati

## Backend
- Runtime: Node.js 20 LTS
- Framework: Express.js + Fastify (hybrid)
- API: REST + GraphQL (hybrid)
- Auth: JWT + OAuth 2.0 + MFA (TOTP)
- Real-time: Socket.io
- Message Queue: RabbitMQ
- Task Queue: Bull (Redis-backed)
- Validation: Joi + Zod
- ORM: Prisma 5.x
- Database: PostgreSQL 16 + pgvector
- Cache: Redis Stack 7.x
- Vector DB: Milvus Lite 2.x
- Object Storage: MinIO (S3-compatible)
- File Processing: Sharp + FFmpeg
- API Gateway: Kong / Nginx

## AI/ML Stack
- ASR: OpenAI Whisper (Gujarati fine-tuned)
- TTS: Coqui TTS / Bark (Gujarati fine-tuned)
- LLM: Mistral 7B (Gujarati fine-tuned) via vLLM/llama.cpp
- Face: MTCNN + ArcFace (ResNet-100)
- Fall Detection: YOLOv8 + Pose Estimation
- Emotion: DeepFace / FER+
- ML Framework: PyTorch + ONNX Runtime + TensorRT
- ML Pipeline: MLflow + DVC
- Feature Store: Feast
- Model Monitoring: Evidently AI + Prometheus
- Vector Search: Milvus
- NLP: spaCy + stanza (Gujarati model)

## Infrastructure
- Container: Docker + Docker Compose
- Orchestration: Docker Swarm / K3s (Kubernetes)
- CI/CD: GitHub Actions / GitLab CI
- Edge Device: NVIDIA Jetson Orin Nano (40 TOPS, 15W)
- Monitoring: Prometheus + Grafana + Loki
- APM: OpenTelemetry + SigNoz
- Backup: pg_dump + MinIO sync + restic
- SSL: Let's Encrypt (certbot)

---

# N. Open Source Tools

All tools licensed under MIT / Apache 2.0 / BSD / MPL 2.0:

React (MIT), Node.js (MIT), PostgreSQL (PostgreSQL), Redis (BSD), MinIO (AGPL v3),
Milvus (Apache 2.0), Whisper (MIT), Coqui TTS (MPL 2.0), Mistral 7B (Apache 2.0),
YOLOv8 (AGPL v3), PyTorch (BSD), ONNX Runtime (MIT), TensorRT (Apache 2.0),
OpenCV (Apache 2.0), FFmpeg (LGPL/GPL), Nginx (BSD), Docker (Apache 2.0),
Prometheus (Apache 2.0), Grafana (AGPL v3), Let's Encrypt (MPL 2.0),
Prisma (Apache 2.0), Socket.io (MIT), RabbitMQ (MPL 2.0), spaCy (MIT),
MLflow (Apache 2.0), DVC (Apache 2.0), Evidently AI (Apache 2.0),
Storybook (MIT), Cypress (MIT), Vitest (MIT)

## Cost Savings vs Proprietary

| Proprietary | Annual Cost | Open Source Equivalent | Savings |
|-------------|-----------|----------------------|---------|
| AWS Transcribe | ,000 | Whisper self-hosted | ~,000 |
| Google TTS | ,800 | Coqui TTS | ~,000 |
| OpenAI API | ,000 | Mistral 7B self-hosted | ~,000 |
| Azure Face API | ,600 | ArcFace + Milvus | ~,000 |
| Salesforce Health Cloud | ,000 | Custom React + PG | ~,000 |
| BetterCloud | ,000 | Custom Application | ~,000 |
| Tableau | ,600 | Grafana + Recharts | ~,500 |
| **Total** | **,000** | **Self-hosted** | **~,500** |


---

# O. Security and Privacy Design

## Defense in Depth Layers

**Layer 1: Network Security**
- VPC / Private subnets (no public DB/Redis)
- WAF (ModSecurity) - SQLi, XSS, CSRF protection
- DDoS protection (Cloudflare + rate limiting)
- VPN-only admin access
- Network segmentation: App, DB, AI inference in separate subnets

**Layer 2: Application Security**
- Input validation (Zod schemas on all endpoints)
- Parameterized queries (Prisma - no SQL injection)
- JWT short expiry (15 min access, 7 day refresh tokens)
- CSRF tokens for state-changing requests
- Rate limiting (100 req/min per user, 10 req/min for AI)
- Helmet.js security headers (CSP, HSTS, X-Frame-Options)
- API key rotation every 90 days

**Layer 3: Authentication & Authorization**
- MFA (TOTP) for all admin and medical accounts
- bcrypt password hashing (cost factor 12)
- RBAC with 8 defined roles
- Session management with Redis (auto-expire on inactivity)
- Account lockout after 5 failed attempts (30 min)
- Resident login: PIN + Face Recognition (no password)

**Layer 4: Data Security**
- AES-256-GCM encryption at rest (pgcrypto)
- TLS 1.3 for all data in transit (including internal)
- Column-level encryption: Aadhaar, medical records
- File encryption: MinIO server-side SSE-S3
- Key management: HashiCorp Vault / AWS KMS

**Layer 5: AI/ML Security**
- All face embeddings stored locally (no cloud transmission)
- Face data auto-delete after 90 days post-discharge
- LLM prompt injection guardrails (NeMo Guardrails)
- PII scrubbing in LLM inputs (Presidio anonymizer)
- Audio data auto-delete after transcription
- Model access: API-key gated, no direct model exposure

**Layer 6: Audit & Compliance**
- Immutable audit log (append-only, no DELETE/UPDATE)
- All data access logged (who, what, when, IP, user-agent)
- Weekly automated security scanning (Trivy + OWASP ZAP)
- Quarterly penetration testing (third-party)
- Incident response playbook (RACI matrix)

## Privacy Compliance (India)

| Regulation | Requirement | Implementation |
|------------|-------------|----------------|
| DPDPA 2023 | Data principal consent | Consent checkboxes at admission, granular opt-in per module |
| DPDPA 2023 | Data fiduciary obligations | DPA with each facility, designated DPO |
| DPDPA 2023 | Purpose limitation | Data used only for care; no third-party sharing |
| DPDPA 2023 | Data minimization | Collect only necessary fields |
| DPDPA 2023 | Right to erasure | Full deletion workflow (legal hold exception) |
| DPDPA 2023 | Breach notification | 72-hour notification system |
| MeitY AI Guidelines | Algorithmic transparency | SHAP values for risk predictions |
| MeitY AI Guidelines | Human oversight | All AI alerts require staff verification |
| Data localization | India-only storage | All servers in Gujarat data center |

## Data Retention

| Category | Active | Archive | Deletion |
|----------|--------|---------|----------|
| Resident Profile | Stay + 7 yrs | 7 yrs | After archive |
| Medical Records | Stay + 15 yrs | 15 yrs | After archive |
| Medication Logs | 3 yrs | 5 yrs | After archive |
| Vitals | 3 yrs | 5 yrs | After archive |
| AI Conversations (text) | 90 days | 1 yr (anonymized) | After archive |
| AI Conversations (audio) | 30 days | - | After 30 days |
| Face Embeddings | Duration of stay | - | On discharge |
| CCTV Feeds | 30 days rolling | 90 days (falls) | After retention |
| Mood Logs | 2 yrs | 5 yrs | After archive |
| Financial Records | 8 yrs | 8 yrs | After 8 yrs |
| Audit Logs | 7 yrs | 7 yrs (immutable) | After 7 yrs |

---

# P. Deployment Architecture

## Option 1: On-Premise (Edge + Local Server) -- RECOMMENDED for NGOs

Local Server (HP ProLiant/Dell): Docker Host - Ubuntu 22.04 LTS
  Frontend (Nginx + React) | Backend (Node.js + Fastify)
  DB (PostgreSQL 16 + pgvector + Redis)
  MinIO Storage | Milvus Vector DB | RabbitMQ
  Specs: 16C/32T, 64GB RAM, 2TB NVMe SSD, UPS-backed
  |
Edge AI Device (NVIDIA Jetson Orin Nano 8GB): 8C ARM, 16GB RAM, 40 TOPS
  Face Recognition (ArcFace) | Fall Detection (YOLOv8)
  ASR (Whisper CTranslate2) | Emotion Recognition (FER+)
  LLM (Mistral 7B 4-bit via llama.cpp)
  |
Camera System (4-8 IP Cams, RTSP) | Staff Tablets (Android/iPad PWA) | Resident Kiosks (Touchscreen PWA)

## Option 2: Hybrid Cloud + Edge (SCALABLE)

Cloud (AWS/Azure): GPU Server (LLM, TTS) | App Server (API) | DB Primary (PGSQL) | CDN | Monitoring
  | VPN Tunnel
On-Premise Edge: NVIDIA Jetson Orin (Face, Fall, ASR) + Local Cache/Backup (operates during outages)

## Hardware Requirements

**Minimum (50 Residents)**: Server (Rs. 85K) + Jetson Orin (Rs. 45K) + UPS (Rs. 15K) + Network (Rs. 8K) + 4 Cameras (Rs. 32K) + 2 Tablets (Rs. 30K) + 1 Kiosk (Rs. 25K) + Misc (Rs. 10K) = **Rs. 2,50,000**

**Recommended (200 Residents)**: Server Dual Xeon (Rs. 2.5L) + Jetson Orin NX (Rs. 75K) + UPS (Rs. 35K) + 10 Cameras (Rs. 85K) + 5 Tablets (Rs. 75K) + 2 Kiosks (Rs. 50K) + UniFi Network (Rs. 25K) + Setup (Rs. 45K) = **Rs. 7,00,000**

---

# Q. Testing Strategy

## Testing Pyramid
- Unit Tests (60%): Jest + React Testing Library + Vitest for services/validation
- Integration Tests (15%): Supertest + Testcontainers for API+DB
- E2E Tests (5%): Cypress for critical user journeys
- AI Model Validation (20%): Evidently AI + Custom evaluation harness
- Static Analysis: ESLint, SonarQube, MyPy (continuous)

## Test Categories

1. **Unit**: 85%+ line coverage, 90%+ branch on critical paths, MSW for API mocking
2. **Integration**: All endpoints positive+negative, test containers with PostgreSQL replica
3. **E2E**: Login -> Dashboard -> Medication Log -> Health Trend; Resident: Companion -> Game -> Mood -> Logout; Admin: Donor -> Volunteer -> Report -> Export
4. **AI/ML**: Accuracy benchmarks, bias testing (age/gender/dialect), latency (P95), robustness (noise, lighting), drift monitoring
5. **Performance**: k6/Artillery: 1000 concurrent users, 500 AI sessions, 24h endurance
6. **Security**: SAST (SonarQube, ESLint), DAST (OWASP ZAP), Dependency (Trivy, npm audit), Quarterly pen test
7. **Accessibility**: axe-core, Lighthouse, NVDA/JAWS screen reader, WCAG 2.1 AA target (AAA for resident screens)
8. **Localization**: Full Gujarati string coverage, Unicode rendering, dialect validation (Surti, Kathiyawadi, Ahmedabadi)

## CI/CD Pipeline
Git Push -> Lint & Format (5m) -> Unit Tests (10m) -> Build Check (5m) -> Integration (15m) -> AI Benchmarks (20m) -> E2E (15m) -> Security Scan (10m) -> Deploy Staging (10m) -> Smoke Tests (5m) -> Production (manual approval)

---

# R. Development Phases

## Phase 0: Foundation & Research (Months 1-2)
- Stakeholder interviews (5 old age homes) -> User research report
- Gujarati ASR data collection (500hr senior speech dataset)
- TTS voice recording (70hr professional)
- Face data collection (500 residents x 20 photos consent-based)
- Tech stack finalization, Architecture Decision Records
- UI/UX wireframes and prototypes (Figma, 12 screens)
- Database schema design (Prisma)
- **Budget: Rs. 5,00,000 | Team: 5 | Milestone: Design Review Sign-off**

## Phase 1: Core Platform (Months 3-5)
- Auth (JWT + MFA + RBAC), Resident CRUD + search + docs
- Room/Bed management, allocation, occupancy tracking
- Medication schedule CRUD + admin logging + missed dose alerts
- Health vitals API (BP, Sugar, Weight, SpO2, Temp)
- Real-time notifications (Socket.io)
- Frontend: Design System (Storybook), Login, Resident Dashboard, Health Dashboard, Medicine Dashboard, Activity Planner
- Unit + Integration tests for all MVP endpoints
- **Budget: Rs. 8,00,000 | Team: 7 | Milestone: MVP Demo with 1 Pilot Facility**

## Phase 2: AI Companion & Games (Months 6-8)
- Gujarati ASR fine-tuning (Whisper Small -> CTranslate2)
- Gujarati TTS pipeline (Coqui TTS fine-tuned)
- LLM fine-tuning (Mistral 7B QLoRA on Gujarati + senior care)
- AI Companion API (Chat, voice chat, storyteller, motivation)
- Edge device setup (Jetson), TensorRT model optimization
- ASR -> LLM -> TTS pipeline integration
- Gujarati Quiz engine, Memory Match game, Brain Score system
- Mood logger + trend visualization + Prophet anomaly detection
- **Budget: Rs. 12,00,000 | Team: 10 | Milestone: AI Companion Beta with Residents**

## Phase 3: Advanced AI & Admin (Months 9-11)
- Face Recognition (MTCNN + ArcFace + Milvus)
- Fall Detection (YOLOv8 + TensorRT + alert pipeline)
- Emotion Recognition (FER+ with mood correlation)
- Health Risk Prediction (feature engineering + XGBoost/LightGBM ensemble)
- Wellness Recommendation engine
- NGO Dashboard (analytics widgets, real-time metrics)
- Donation Module (donor management, receipt generation, 80G)
- Volunteer Module (scheduling, check-in/out, hours)
- Report Generation (standard + custom)
- **Budget: Rs. 10,00,000 | Team: 12 | Milestone: Full Feature Complete**

## Phase 4: Scale & Polish (Months 12-14)
- Performance optimization (load testing, query optimization, CDN)
- Security audit (penetration testing, vulnerability remediation)
- Accessibility audit (WCAG 2.1 AA compliance)
- Multi-facility support (org isolation, super admin)
- Documentation (Gujarati user manuals, admin guides, API docs)
- Training materials (Gujarati video tutorials)
- Pilot deployment (3 facilities, 30-day stabilization)
- **Budget: Rs. 5,00,000 | Team: 8 | Milestone: GA Launch Ready**

## Phase 5: Launch & Iteration (Months 15-16)
- Production deployment (10 initial facilities)
- Bug fixes & stabilization (2-week sprints)
- User feedback integration (v2.0 feature prioritization)
- Model improvement (retrain on real user data)
- Community building (WhatsApp group for admins)
- **Budget: Rs. 3,00,000 | Team: 6 | Milestone: 10 Facilities Live**

## Overall Budget Summary

| Phase | Duration | Budget (Rs.) | Team |
|-------|----------|-------------|------|
| Phase 0 | 2 months | 5,00,000 | 5 |
| Phase 1 | 3 months | 8,00,000 | 7 |
| Phase 2 | 3 months | 12,00,000 | 10 |
| Phase 3 | 3 months | 10,00,000 | 12 |
| Phase 4 | 2 months | 5,00,000 | 8 |
| Phase 5 | 2 months | 3,00,000 | 6 |
| Contingency (15%) | - | 6,45,000 | - |
| **Grand Total** | **15 months** | **Rs. 49,45,000** | **Avg 8** |

---

# S. Cost Analysis

## Total Cost of Ownership -- 3 Year Projection

### Scenario A: Single Facility (50 Residents) -- On-Premise Edge

| Cost Category | Year 1 | Year 2 | Year 3 | 3-Year Total |
|--------------|--------|--------|--------|-------------|
| **CAPEX** | | | | |
| Server Hardware | 85,000 | - | - | 85,000 |
| Jetson Orin Edge AI | 45,000 | - | 45,000 (refresh) | 90,000 |
| Cameras + Network | 50,000 | - | - | 50,000 |
| Tablets + Kiosk | 55,000 | - | 27,500 (replace) | 82,500 |
| UPS + Installation | 25,000 | - | - | 25,000 |
| **OPEX** | | | | |
| Electricity + Cooling | 36,000 | 38,000 | 40,000 | 114,000 |
| Internet (backup 4G) | 18,000 | 18,000 | 18,000 | 54,000 |
| Cloud GPU (optional LLM) | 60,000 | 60,000 | 60,000 | 180,000 |
| Maintenance (10% HW) | 26,000 | 26,000 | 26,000 | 78,000 |
| Software Updates | 12,000 | 12,000 | 12,000 | 36,000 |
| Staff Training | 20,000 | 10,000 | 10,000 | 40,000 |
| **Annual Total** | **4,32,000** | **1,64,000** | **2,38,500** | **8,34,500** |
| **Monthly Avg** | **36,000** | **13,667** | **19,875** | **23,180** |

### Scenario B: Multi-Facility NGO (5 facilities x 50 residents = 250 total)

With shared cloud infrastructure and centralized management:
- Monthly cost per facility: ~Rs. 12,000-15,000
- 3-year TCO: Rs. 28,00,000 (vs Rs. 42,00,000 for 5 independent facilities)

### ROI Analysis
- Staff time savings: 3 hrs/day per 20 residents = Rs. 1,08,000/yr per facility
- Medication error reduction: 60% fewer missed doses = Rs. 72,000/yr savings
- Donation increase via transparency: 25% uplift = Rs. 1,20,000/yr
- **Total annual savings: Rs. 3,00,000+ per facility**
- **ROI: ~8x over 3 years**

---

# T. Future Enhancements

## Phase 6 (Months 17-20)

1. **Telemedicine Integration**: Video consultation with remote doctors, integrated vitals sharing, e-prescription
2. **Wearable Device Integration**: Smartwatch/Band sync for heart rate, steps, sleep (Fitbit, Apple Watch, Mi Band APIs)
3. **Family Connect Portal (opt-in)**: Limited-read dashboard for family members with activity/mood/health summaries
4. **Multi-Facility Analytics**: Cross-organization benchmarking, best practice identification, state-level dashboards

## Phase 7 (Months 21-24)

5. **Gujarati Voice Biometrics**: Speaker identification for personalized AI companion experience, voice-based authentication
6. **Predictive Health Platform**: 30-day hospitalization risk prediction, fall risk dynamic scoring, sepsis early warning
7. **Ambient Sensors Integration**: Non-intrusive sleep monitoring, room occupancy tracking, temperature/humidity sensing, motion pattern analysis
8. **IVR/PSTN Integration**: Voice calls to resident rooms, automated check-in calls, family notification calls

## Phase 8 (Months 25-30)

9. **Mobile App (Native)**: React Native for staff and family, offline-first, biometric auth, push notifications
10. **AI-Driven Staff Rostering**: Predictive scheduling based on resident needs, skill matching, optimal ratio compliance
11. **Government Integration**: API integration with Ayushman Bharat, PM-JAY, state senior care schemes, direct benefit transfer
12. **Research Platform**: Anonymized dataset contribution for geriatric care research, academic collaboration APIs

## Long-Term Vision (3-5 Years)

13. **Gujarat State Senior Care Network**: Interconnected platform across all 1,200+ old age homes in Gujarat
14. **Senior Care AI Assistant Skill Ecosystem**: Third-party skill development for the AI companion (similar to Alexa Skills)
15. **Gujarati LLM Foundation Model**: Contribute to building a dedicated Gujarati LLM for healthcare/senior care domain
16. **Geriatric Care Quality Index**: AI-computed quality score for each facility based on 200+ metrics, publicly reported for transparency
17. **Dementia-Specific Module**: Specialized cognitive care, location tracking (wandering prevention), personalized reminiscence therapy
18. **Robotic Integration**: API hooks for companion robots (Misa, ElliQ) for physical assistance and social interaction

---

*End of Document*

*Prepared by: Senior Software Architect, AI Engineer & Product Management Team*
*Version 2.0 | June 2026*
*For: SSIP Startup Submission, NGO Demonstration, Academic Final Year Project & Investor Presentation*
