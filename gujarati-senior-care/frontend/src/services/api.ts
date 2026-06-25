import axios from 'axios'

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default API

export const authAPI = {
  login: (email: string, password: string) =>
    API.post('/auth/login', { email, password }),
  register: (data: any) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
}

export const residentAPI = {
  list: (params?: any) => API.get('/residents', { params }),
  create: (data: any) => API.post('/residents', data),
  get: (id: number) => API.get(`/residents/${id}`),
  update: (id: number, data: any) => API.put(`/residents/${id}`, data),
  delete: (id: number) => API.delete(`/residents/${id}`),
  getMedicalHistory: (id: number) => API.get(`/residents/${id}/medical-history`),
  addCondition: (id: number, data: any) => API.post(`/residents/${id}/conditions`, data),
  addAllergy: (id: number, data: any) => API.post(`/residents/${id}/allergies`, data),
  getNotes: (id: number) => API.get(`/residents/${id}/notes`),
}

export const medicationAPI = {
  catalog: (params?: any) => API.get('/medications/catalog', { params }),
  addMedication: (data: any) => API.post('/medications/catalog', data),
  schedules: (params?: any) => API.get('/medications/schedules', { params }),
  createSchedule: (data: any) => API.post('/medications/schedules', data),
  today: (params?: any) => API.get('/medications/today', { params }),
  administer: (data: any) => API.post('/medications/administer', data),
  missed: (params?: any) => API.get('/medications/missed', { params }),
  inventory: (params?: any) => API.get('/medications/inventory', { params }),
}

export const healthAPI = {
  recordBP: (residentId: number, data: any) => API.post(`/health/bp?resident_id=${residentId}`, data),
  getBP: (id: number, params?: any) => API.get(`/health/bp/${id}`, { params }),
  recordSugar: (residentId: number, data: any) => API.post(`/health/sugar?resident_id=${residentId}`, data),
  getSugar: (id: number, params?: any) => API.get(`/health/sugar/${id}`, { params }),
  recordWeight: (residentId: number, data: any) => API.post(`/health/weight?resident_id=${residentId}`, data),
  getWeight: (id: number, params?: any) => API.get(`/health/weight/${id}`, { params }),
  recordOxygen: (residentId: number, data: any) => API.post(`/health/oxygen?resident_id=${residentId}`, data),
  getOxygen: (id: number, params?: any) => API.get(`/health/oxygen/${id}`, { params }),
  summary: (id: number) => API.get(`/health/summary/${id}`),
  doctorVisits: (id: number) => API.get(`/health/doctor-visits/${id}`),
  addDoctorVisit: (data: any) => API.post('/health/doctor-visits', data),
}

export const aiAPI = {
  chat: (data: any) => API.post('/ai/chat', data),
  voiceChat: (formData: FormData) => API.post('/ai/voice-chat', formData),
  getStories: (params?: any) => API.get('/ai/stories', { params }),
  getStory: (id: number) => API.get(`/ai/stories/${id}`),
  getBhajans: (params?: any) => API.get('/ai/bhajans', { params }),
  getMotivation: () => API.get('/ai/motivation'),
  getConversations: (residentId: number) => API.get(`/ai/conversations/${residentId}`),
}

export const gameAPI = {
  quizzes: (params?: any) => API.get('/games/quizzes', { params }),
  getQuiz: (id: number) => API.get(`/games/quizzes/${id}`),
  submitQuiz: (quizId: number, data: any) => API.post(`/games/quizzes/${quizId}/attempt`, data),
  memoryGames: (params?: any) => API.get('/games/memory', { params }),
  submitMemoryGame: (gameId: number, data: any) => API.post(`/games/memory/${gameId}/attempt`, data),
  dailyScore: (residentId: number) => API.get(`/games/daily-score/${residentId}`),
  history: (residentId: number) => API.get(`/games/history/${residentId}`),
}

export const moodAPI = {
  log: (data: any) => API.post('/mood/log', data),
  history: (residentId: number, params?: any) => API.get(`/mood/history/${residentId}`, { params }),
  trends: (residentId: number, params?: any) => API.get(`/mood/trends/${residentId}`, { params }),
  calendar: (residentId: number, params?: any) => API.get(`/mood/calendar/${residentId}`, { params }),
  wellnessReport: (residentId: number) => API.get(`/mood/wellness-report/${residentId}`),
  groupAnalytics: (params?: any) => API.get('/mood/group-analytics', { params }),
}

export const activityAPI = {
  list: (params?: any) => API.get('/activities', { params }),
  create: (data: any) => API.post('/activities', data),
  schedules: (params?: any) => API.get('/activities/schedules', { params }),
  createSchedule: (data: any) => API.post('/activities/schedules', data),
  logCompletion: (data: any) => API.post('/activities/log', data),
  todayPlan: (residentId: number) => API.get(`/activities/today-plan/${residentId}`),
  report: (params?: any) => API.get('/activities/report', { params }),
  logWater: (residentId: number, amount: number) =>
    API.post(`/activities/water-intake?resident_id=${residentId}&amount_ml=${amount}`),
}

export const dashboardAPI = {
  overview: () => API.get('/dashboard/overview'),
  healthAnalytics: () => API.get('/dashboard/health-analytics'),
  residentAnalytics: () => API.get('/dashboard/resident-analytics'),
  donations: () => API.get('/dashboard/donations'),
  volunteers: () => API.get('/dashboard/volunteers'),
  cognitive: () => API.get('/dashboard/cognitive'),
}

export const donationAPI = {
  donors: (params?: any) => API.get('/donations/donors', { params }),
  createDonor: (data: any) => API.post('/donations/donors', data),
  list: (params?: any) => API.get('/donations', { params }),
  create: (data: any) => API.post('/donations', data),
  generateReceipt: (id: number) => API.post(`/donations/${id}/receipt`),
  summary: () => API.get('/donations/summary'),
}

export const volunteerAPI = {
  list: (params?: any) => API.get('/volunteers', { params }),
  create: (data: any) => API.post('/volunteers', data),
  schedules: (params?: any) => API.get('/volunteers/schedules', { params }),
  createSchedule: (id: number, data: any) => API.post(`/volunteers/${id}/schedule`, data),
  checkIn: (id: number) => API.post(`/volunteers/check-in?volunteer_id=${id}`),
  checkOut: (id: number) => API.post(`/volunteers/check-out?volunteer_id=${id}`),
  hoursReport: (params?: any) => API.get('/volunteers/hours-report', { params }),
}

export const helpdeskAPI = {
  dashboard: () => API.get('/helpdesk/dashboard/'),
  categories: (params?: any) => API.get('/helpdesk/categories/', { params }),
  tickets: (params?: any) => API.get('/helpdesk/tickets/', { params }),
  getTicket: (id: number) => API.get(`/helpdesk/tickets/${id}/`),
  createTicket: (data: any) => API.post('/helpdesk/tickets/', data),
  updateTicket: (id: number, data: any) => API.patch(`/helpdesk/tickets/${id}/`, data),
  addComment: (data: any) => API.post('/helpdesk/comments/', data),
}

export const faceAPI = {
  register: (formData: FormData) => API.post('/face/register', formData),
  recognize: (formData: FormData) => API.post('/face/recognize', formData),
  registered: () => API.get('/face/registered'),
  capture: () => API.post('/face/capture'),
  logs: () => API.get('/face/logs'),
  detectFaces: (formData: FormData) => API.post('/face/detect-faces', formData),
  detectFall: (formData: FormData) => API.post('/face/detect-fall', formData),
  detectEmotion: (formData: FormData) => API.post('/face/detect-emotion', formData),
  emotionHistory: (residentId: number) => API.get(`/face/emotion-history/${residentId}`),
  healthRisks: (residentId: number) => API.get(`/face/health-risk/${residentId}`),
  recommendations: (residentId: number) => API.get(`/face/recommendations/${residentId}`),
}
