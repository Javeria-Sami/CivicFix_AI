import { apiRequest, fetchProtectedBlobUrl } from '@/lib/apiClient'
import type {
  AIAnalysisOut,
  AnalyticsSummaryOut,
  AssignmentOut,
  AuthorityMapMarker,
  CategoryOut,
  CitizenAISummaryOut,
  ComplaintOut,
  ComplaintPublicTrackOut,
  ComplaintStatus,
  DuplicateMatchOut,
  MarkAllReadOut,
  NotificationOut,
  PaginatedResponse,
  PriorityLevel,
  PublicMapMarker,
  ResolutionEvidenceOut,
  StatusHistoryOut,
  UnreadCountOut,
} from '@/types/api'

export const categoriesService = {
  list: (includeInactive = false) =>
    apiRequest<CategoryOut[]>(`/categories?include_inactive=${includeInactive}`),

  create: (payload: { slug: string; name: string; description?: string; default_priority_weight: number }) =>
    apiRequest<CategoryOut>('/categories', { method: 'POST', body: JSON.stringify(payload) }),

  update: (
    id: string,
    payload: { name?: string; description?: string; default_priority_weight?: number; is_active?: boolean },
  ) => apiRequest<CategoryOut>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
}

export interface ListComplaintsParams {
  page?: number
  page_size?: number
  status?: string
  category_id?: string
  priority?: string
  q?: string
  sort_by?: 'created_at' | 'priority' | 'status'
  sort_order?: 'asc' | 'desc'
}

export const complaintsService = {
  create: (payload: {
    category_id: string
    title?: string
    description: string
    address_text?: string
    latitude: number
    longitude: number
  }) => apiRequest<ComplaintOut>('/complaints', { method: 'POST', body: JSON.stringify(payload) }),

  list: (params: ListComplaintsParams = {}) => {
    const sp = new URLSearchParams()
    if (params.page) sp.set('page', String(params.page))
    if (params.page_size) sp.set('page_size', String(params.page_size))
    if (params.status) sp.set('status', params.status)
    if (params.category_id) sp.set('category_id', params.category_id)
    if (params.priority) sp.set('priority', params.priority)
    if (params.q) sp.set('q', params.q)
    if (params.sort_by) sp.set('sort_by', params.sort_by)
    if (params.sort_order) sp.set('sort_order', params.sort_order)
    const qs = sp.toString()
    return apiRequest<PaginatedResponse<ComplaintOut>>(`/complaints${qs ? `?${qs}` : ''}`)
  },

  getById: (id: string) => apiRequest<ComplaintOut>(`/complaints/${id}`),

  trackPublic: (trackingCode: string) =>
    apiRequest<ComplaintPublicTrackOut>(`/complaints/track/${encodeURIComponent(trackingCode.trim().toUpperCase())}`),

  updateCitizen: (
    id: string,
    payload: { title?: string; description?: string; address_text?: string; latitude?: number; longitude?: number },
  ) => apiRequest<ComplaintOut>(`/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  override: (id: string, payload: { category_id?: string; priority?: PriorityLevel; note?: string }) =>
    apiRequest<ComplaintOut>(`/complaints/${id}/override`, { method: 'PATCH', body: JSON.stringify(payload) }),

  transitionStatus: (id: string, payload: { new_status: ComplaintStatus; note?: string }) =>
    apiRequest<ComplaintOut>(`/complaints/${id}/status`, { method: 'POST', body: JSON.stringify(payload) }),

  getHistory: (id: string) => apiRequest<StatusHistoryOut[]>(`/complaints/${id}/history`),

  assign: (id: string, payload: { assigned_to: string; team_name?: string; notes?: string }) =>
    apiRequest<AssignmentOut>(`/complaints/${id}/assign`, { method: 'POST', body: JSON.stringify(payload) }),

  getAssignments: (id: string) => apiRequest<AssignmentOut[]>(`/complaints/${id}/assignments`),

  uploadImage: (id: string, file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiRequest(`/complaints/${id}/images`, { method: 'POST', body: fd })
  },

  getProtectedImageUrl: (complaintId: string, imageId: string) =>
    fetchProtectedBlobUrl(`/complaints/${complaintId}/images/${imageId}`),

  addEvidence: (id: string, note: string, file?: File | null) => {
    const fd = new FormData()
    fd.append('note', note)
    if (file) fd.append('file', file)
    return apiRequest<ResolutionEvidenceOut>(`/complaints/${id}/evidence`, { method: 'POST', body: fd })
  },

  getEvidence: (id: string) => apiRequest<ResolutionEvidenceOut[]>(`/complaints/${id}/evidence`),
}

export const mapsService = {
  publicMarkers: (params: { category?: string; status?: string } = {}) => {
    const sp = new URLSearchParams()
    if (params.category) sp.set('category', params.category)
    if (params.status) sp.set('status', params.status)
    const qs = sp.toString()
    return apiRequest<PublicMapMarker[]>(`/maps/public${qs ? `?${qs}` : ''}`)
  },

  authorityMarkers: (params: { category?: string; status?: string; priority?: string } = {}) => {
    const sp = new URLSearchParams()
    if (params.category) sp.set('category', params.category)
    if (params.status) sp.set('status', params.status)
    if (params.priority) sp.set('priority', params.priority)
    const qs = sp.toString()
    return apiRequest<AuthorityMapMarker[]>(`/maps/authority${qs ? `?${qs}` : ''}`)
  },
}

export const analyticsService = {
  summary: () => apiRequest<AnalyticsSummaryOut>('/analytics/summary'),
}

export const aiService = {
  getAnalysis: (complaintId: string) => apiRequest<AIAnalysisOut>(`/complaints/${complaintId}/ai`),
  getCitizenSummary: (complaintId: string) => apiRequest<CitizenAISummaryOut>(`/complaints/${complaintId}/ai`),
  reanalyze: (complaintId: string) =>
    apiRequest<AIAnalysisOut>(`/complaints/${complaintId}/ai/reanalyze`, { method: 'POST' }),
  getDuplicates: (complaintId: string) =>
    apiRequest<DuplicateMatchOut[]>(`/complaints/${complaintId}/duplicates`),
  reviewDuplicate: (matchId: string, reviewStatus: 'confirmed' | 'dismissed') =>
    apiRequest<DuplicateMatchOut>(`/duplicates/${matchId}`, {
      method: 'PATCH',
      body: JSON.stringify({ review_status: reviewStatus }),
    }),
}

export const notificationsService = {
  list: (params: { page?: number; page_size?: number; unread_only?: boolean } = {}) => {
    const sp = new URLSearchParams()
    if (params.page) sp.set('page', String(params.page))
    if (params.page_size) sp.set('page_size', String(params.page_size))
    if (params.unread_only) sp.set('unread_only', 'true')
    const qs = sp.toString()
    return apiRequest<PaginatedResponse<NotificationOut>>(`/notifications${qs ? `?${qs}` : ''}`)
  },
  unreadCount: () => apiRequest<UnreadCountOut>('/notifications/unread-count'),
  markRead: (id: string) => apiRequest<NotificationOut>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest<MarkAllReadOut>('/notifications/read-all', { method: 'PATCH' }),
}
