export interface UserProfile {
  phone: string
  location: string
  language: string
  emergency_contact_name: string
  emergency_contact_phone: string
  accessibility_high_contrast: boolean
  accessibility_large_text: boolean
  privacy_share_location: boolean
  privacy_save_history: boolean
  bio: string
}

export interface User {
  id: number
  email: string
  full_name: string
  is_active: boolean
  is_guest: boolean
  role: string
  created_at: string
  profile: UserProfile | null
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}

export interface SavedResource {
  id: number
  module: string
  resource_id: string
  title: string
  summary: string
  created_at: string
}

export interface HealthResource {
  id: string
  category: string
  title: string
  summary: string
  steps: string[]
}

export interface HealthcareClinic {
  id: string
  name: string
  type: string
  hours: string
  phone: string
  address: string
  services: string[]
}

export interface SymptomGuideResponse {
  urgency_level: 'self_care' | 'schedule_visit' | 'urgent_care'
  summary: string
  self_care_steps: string[]
  red_flags: string[]
  disclaimer: string
}

export interface WellnessCheckIn {
  id: number
  mood_score: number
  sleep_hours: number
  water_glasses: number
  notes: string
  created_at: string
}

export interface EducationResource {
  id: string
  subject: string
  level: string
  duration: string
  title: string
  summary: string
  key_takeaways: string[]
}

export interface StudyTip {
  id: string
  title: string
  description: string
}

export interface StudyTask {
  id: number
  title: string
  subject: string
  completed: boolean
  notes: string
  created_at: string
}

export type ComplaintStatus = 'open' | 'in_review' | 'in_progress' | 'resolved'
export type ComplaintPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface ComplaintUpdateItem {
  id: number
  status: string
  note: string
  updated_by: string
  created_at: string
}

export interface Complaint {
  id: number
  tracking_code: string
  reporter_name: string
  title: string
  description: string
  category: string
  location: string
  priority: ComplaintPriority
  status: ComplaintStatus
  upvotes: number
  created_at: string
  updated_at: string
  updates: ComplaintUpdateItem[]
}

export interface CommunityStats {
  total: number
  open: number
  in_review: number
  in_progress: number
  resolved: number
  by_category: Record<string, number>
}

export type ScamCheckType = 'sms' | 'email' | 'link'

export interface ScamReason {
  signal: string
  severity: 'low' | 'medium' | 'high'
  explanation: string
}

export interface ScamAnalyzeResponse {
  check_type: ScamCheckType
  risk_score: number
  risk_level: 'low' | 'medium' | 'high'
  verdict: string
  reasons: ScamReason[]
  recommendations: string[]
  highlighted_keywords: string[]
}

export interface ScamHistoryItem {
  id: number
  check_type: ScamCheckType
  input_preview: string
  risk_score: number
  risk_level: 'low' | 'medium' | 'high'
  reasons: ScamReason[]
  created_at: string
}

export interface EmergencyContact {
  id: string
  category: string
  name: string
  number: string
  alt_number: string
  availability: string
  description: string
}

export interface FirstAidGuide {
  id: string
  title: string
  urgency: string
  steps: string[]
}

export interface DisasterChecklist {
  id: string
  title: string
  items: string[]
}

export interface SuggestedAction {
  label: string
  route: string
}

export interface AIChatResponse {
  reply: string
  intent: string
  source: string
  confidence: number
  suggested_actions: SuggestedAction[]
  disclaimer: string
  session_id: string
}

export interface AIChatHistoryItem {
  id: number
  role: 'user' | 'assistant'
  content: string
  intent: string
  source: string
  suggested_actions: SuggestedAction[]
  created_at: string
}

export interface NotificationItem {
  id: number
  title: string
  message: string
  category: string
  is_read: boolean
  created_at: string
}

export interface SearchResultItem {
  module: string
  title: string
  subtitle: string
  route: string
}

export interface DashboardSummary {
  community_updates: Array<{
    id: number
    tracking_code: string
    title: string
    category: string
    status: string
    location: string
    upvotes: number
  }>
  stats: {
    total_complaints: number
    resolved_complaints: number
    total_safety_scans: number
    high_risk_detected: number
  }
  safety_tips: string[]
  emergency_contacts: EmergencyContact[]
  user: {
    authenticated: boolean
    full_name: string
    is_guest: boolean
  }
}
