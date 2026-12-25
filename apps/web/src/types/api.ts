export type RoleSlug = 'citizen' | 'field_staff' | 'complaint_officer' | 'authority_admin'

export type ComplaintStatus =
  | 'submitted'
  | 'under_review'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected'

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical'

export interface RoleOut {
  id: string
  slug: RoleSlug
  name: string
}

export interface UserOut {
  id: string
  full_name: string
  email: string
  is_active: boolean
  role: RoleOut
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  expires_in_minutes: number
  user: UserOut
}

export interface CategoryOut {
  id: string
  slug: string
  name: string
  description: string | null
  default_priority_weight: number
  is_active: boolean
}

export interface CategoryBrief {
  id: string
  slug: string
  name: string
}

export interface ComplaintImageOut {
  id: string
  original_filename: string | null
  content_type: string
  file_size_bytes: number
  created_at: string
}

export interface ComplaintOut {
  id: string
  tracking_code: string
  reporter_id: string
  category: CategoryBrief
  title: string | null
  description: string
  address_text: string | null
  latitude: number
  longitude: number
  status: ComplaintStatus
  priority: PriorityLevel
  priority_overridden: boolean
  ai_status: string
  created_at: string
  updated_at: string
  images: ComplaintImageOut[]
}

export interface StatusHistoryOut {
  id: string
  previous_status: ComplaintStatus | null
  new_status: ComplaintStatus
  changed_by: string
  note: string | null
  created_at: string
}

export interface ComplaintPublicTrackOut {
  tracking_code: string
  category: CategoryBrief
  status: ComplaintStatus
  priority: PriorityLevel
  approx_latitude: number
  approx_longitude: number
  created_at: string
  updated_at: string
  history: StatusHistoryOut[]
}

export interface AssignmentOut {
  id: string
  complaint_id: string
  assigned_to: string
  assigned_by: string
  team_name: string | null
  notes: string | null
  is_active: boolean
  assigned_at: string
}

export interface ResolutionEvidenceOut {
  id: string
  complaint_id: string
  uploaded_by: string
  storage_key: string | null
  content_type: string | null
  note: string
  created_at: string
}

export interface PublicMapMarker {
  tracking_code: string
  category_slug: string
  category_name: string
  status: ComplaintStatus
  approx_latitude: number
  approx_longitude: number
  created_at: string
}

export interface AuthorityMapMarker {
  id: string
  tracking_code: string
  category_slug: string
  category_name: string
  status: ComplaintStatus
  priority: PriorityLevel
  latitude: number
  longitude: number
  created_at: string
}

export interface AnalyticsSummaryOut {
  total_complaints: number
  by_status: Record<string, number>
  by_category: Record<string, number>
  by_priority: Record<string, number>
}

export interface AIAnalysisOut {
  id: string
  complaint_id: string
  version: number
  is_latest: boolean
  model_name: string
  suggested_category_slug: string | null
  subcategory: string | null
  summary: string | null
  image_evidence: string | null
  confidence: number | null
  needs_human_review: boolean
  recommended_priority: PriorityLevel | null
  priority_score: number | null
  priority_rationale: {
    priority_score?: number
    priority_level?: string
    explanation?: string
    ruleset_version?: string
    contributing_factors?: Array<{ factor: string; points: number; reason: string }>
  } | null
  ruleset_version: string | null
  raw_status: string
  error_message: string | null
  created_at: string
}

export interface DuplicateMatchOut {
  id: string
  complaint_id: string
  candidate_complaint_id: string
  candidate_tracking_code: string | null
  candidate_summary: string | null
  distance_meters: number
  text_similarity: number
  combined_score: number
  match_level: string
  review_status: 'pending_review' | 'confirmed' | 'dismissed'
  created_at: string
}

export interface CitizenAISummaryOut {
  complaint_id: string
  ai_status: string
  suggested_category_slug: string | null
  plain_language_note: string
  summary: string | null
  recommended_priority: PriorityLevel | null
}

export interface NotificationOut {
  id: string
  user_id: string
  complaint_id: string | null
  notification_type: string
  title: string
  message: string
  is_read: boolean
  read_at: string | null
  created_at: string
}

export interface UnreadCountOut {
  unread_count: number
}

export interface MarkAllReadOut {
  marked_count: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface ApiErrorBody {
  error?: {
    code?: string
    message?: string
    details?: Array<{ loc?: unknown[]; msg?: string }> | null
  }
}
