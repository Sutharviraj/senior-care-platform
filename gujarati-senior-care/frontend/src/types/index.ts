export interface User {
  id: number
  email: string
  full_name: string
  phone?: string
  role: string
  is_active: boolean
  preferred_language: string
  resident_id?: number
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
  token_type: string
  user: User
}

export interface Resident {
  id: number
  unique_id?: string
  first_name: string
  middle_name?: string
  last_name: string
  date_of_birth: string
  gender?: string
  blood_group?: string
  phone?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  primary_language: string
  admission_date: string
  status: string
  photo?: string
  created_at?: string
}

export interface MedicationSchedule {
  id: number
  resident_name: string
  resident_id: number
  medication: string
  dosage: string
  times: string
  instructions?: string
  status: string
  administered_at?: string
}

export interface VitalReading {
  id: number
  systolic?: number
  diastolic?: number
  glucose_level?: number
  weight_kg?: number
  sp02?: number
  recorded_at: string
}

export interface MoodEntry {
  id: number
  resident_id: number
  mood_level: number
  mood_label?: string
  reason_text?: string
  logged_at: string
}

export interface AIChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface DashboardStats {
  total_residents: number
  active_residents: number
  occupancy_rate: number
  total_staff: number
  today_medications_administered: number
  low_mood_alerts: number
}
