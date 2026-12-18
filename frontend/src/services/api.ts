import type {
  AIChatHistoryItem,
  AIChatResponse,
  CommunityStats,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  DashboardSummary,
  DisasterChecklist,
  EducationResource,
  EmergencyContact,
  FirstAidGuide,
  HealthResource,
  HealthcareClinic,
  NotificationItem,
  SavedResource,
  ScamAnalyzeResponse,
  ScamCheckType,
  ScamHistoryItem,
  SearchResultItem,
  StudyTask,
  StudyTip,
  SymptomGuideResponse,
  TokenResponse,
  User,
  WellnessCheckIn,
} from '@/types'

const rawApiUrl =
  import.meta.env.VITE_API_URL?.trim() || (import.meta.env.PROD ? '' : 'http://localhost:8000')
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '')
const TOKEN_KEY = 'lifesync_access_token'

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(options.headers || {})
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new ApiError(
      'Unable to connect to LifeSync server. Please check that the backend is running.',
      0
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  const data = text ? JSON.parse(text) : null

  if (!response.ok) {
    const detail =
      (data && (typeof data.detail === 'string' ? data.detail : data.detail?.[0]?.msg)) ||
      `Request failed (${response.status})`
    throw new ApiError(detail, response.status)
  }

  return data as T
}

export const authApi = {
  register: (payload: { full_name: string; email: string; password: string }) =>
    request<TokenResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<TokenResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  guest: (display_name = 'Guest Explorer') =>
    request<TokenResponse>('/api/auth/guest', {
      method: 'POST',
      body: JSON.stringify({ display_name }),
    }),
  me: () => request<User>('/api/auth/me'),
}

export const userApi = {
  getProfile: () => request<User>('/api/users/profile'),
  updateProfile: (payload: Record<string, unknown>) =>
    request<User>('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getSaved: () => request<SavedResource[]>('/api/users/saved'),
  saveResource: (payload: {
    module: string
    resource_id: string
    title: string
    summary: string
  }) =>
    request<SavedResource>('/api/users/saved', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteSaved: (id: number) =>
    request<void>(`/api/users/saved/${id}`, { method: 'DELETE' }),
  getActivity: () =>
    request<{
      complaints_count: number
      saved_count: number
      checkins_count: number
      study_tasks_count: number
    }>('/api/users/activity'),
}

export const dashboardApi = {
  getSummary: () => request<DashboardSummary>('/api/dashboard/summary'),
  search: (q: string) =>
    request<{ query: string; count: number; results: SearchResultItem[] }>(
      `/api/search?q=${encodeURIComponent(q)}`
    ),
}

export const healthApi = {
  getResources: (category = 'all') =>
    request<HealthResource[]>(
      `/api/health/resources${category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`
    ),
  getDirectory: (q = '') =>
    request<HealthcareClinic[]>(
      `/api/health/directory${q ? `?q=${encodeURIComponent(q)}` : ''}`
    ),
  symptomGuide: (payload: { symptoms: string; duration_days: number; age_group: string }) =>
    request<SymptomGuideResponse>('/api/health/symptom-guide', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getCheckins: () => request<WellnessCheckIn[]>('/api/health/checkins'),
  createCheckin: (payload: {
    mood_score: number
    sleep_hours: number
    water_glasses: number
    notes: string
  }) =>
    request<WellnessCheckIn>('/api/health/checkins', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

export const educationApi = {
  getResources: (subject = 'all', q = '') => {
    const params = new URLSearchParams()
    if (subject && subject !== 'all') params.set('subject', subject)
    if (q.trim()) params.set('q', q.trim())
    const qs = params.toString()
    return request<EducationResource[]>(`/api/education/resources${qs ? `?${qs}` : ''}`)
  },
  getStudyTips: () => request<StudyTip[]>('/api/education/study-tips'),
  getPlan: () => request<StudyTask[]>('/api/education/plan'),
  createTask: (payload: { title: string; subject: string; notes: string }) =>
    request<StudyTask>('/api/education/plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTask: (id: number, payload: { completed?: boolean; title?: string; notes?: string }) =>
    request<StudyTask>(`/api/education/plan/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteTask: (id: number) =>
    request<void>(`/api/education/plan/${id}`, { method: 'DELETE' }),
}

export const communityApi = {
  getStats: () => request<CommunityStats>('/api/community/stats'),
  getComplaints: (filters?: { category?: string; status?: string; q?: string }) => {
    const params = new URLSearchParams()
    if (filters?.category && filters.category !== 'all') params.set('category', filters.category)
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status)
    if (filters?.q?.trim()) params.set('q', filters.q.trim())
    const qs = params.toString()
    return request<Complaint[]>(`/api/community/complaints${qs ? `?${qs}` : ''}`)
  },
  createComplaint: (payload: {
    title: string
    description: string
    category: string
    location: string
    priority: ComplaintPriority
    reporter_name?: string
  }) =>
    request<Complaint>('/api/community/complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackComplaint: (trackingCode: string) =>
    request<Complaint>(`/api/community/complaints/track/${encodeURIComponent(trackingCode)}`),
  upvoteComplaint: (id: number) =>
    request<Complaint>(`/api/community/complaints/${id}/upvote`, { method: 'POST' }),
  updateStatus: (id: number, payload: { status: ComplaintStatus; note: string }) =>
    request<Complaint>(`/api/community/complaints/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
}

export const safetyApi = {
  analyze: (payload: { check_type: ScamCheckType; content: string; sender?: string }) =>
    request<ScamAnalyzeResponse>('/api/safety/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getHistory: () => request<ScamHistoryItem[]>('/api/safety/history'),
  getTips: () => request<{ tips: string[] }>('/api/safety/tips'),
}

export const emergencyApi = {
  getContacts: (category = 'all') =>
    request<EmergencyContact[]>(
      `/api/emergency/contacts${category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`
    ),
  getFirstAid: () => request<FirstAidGuide[]>('/api/emergency/first-aid'),
  getGuides: () => request<DisasterChecklist[]>('/api/emergency/guides'),
}

export const aiApi = {
  getPrompts: () => request<{ prompts: string[] }>('/api/ai/prompts'),
  chat: (message: string, session_id = 'default') =>
    request<AIChatResponse>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, session_id }),
    }),
  getHistory: (session_id = 'default') =>
    request<AIChatHistoryItem[]>(`/api/ai/history?session_id=${encodeURIComponent(session_id)}`),
  clearHistory: (session_id = 'default') =>
    request<{ cleared: number }>(`/api/ai/history?session_id=${encodeURIComponent(session_id)}`, {
      method: 'DELETE',
    }),
}

export const notificationsApi = {
  list: () => request<NotificationItem[]>('/api/notifications/'),
  markRead: (id: number) =>
    request<NotificationItem>(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () =>
    request<{ marked_read: number }>('/api/notifications/read-all', { method: 'POST' }),
}
