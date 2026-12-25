import { apiRequest } from '@/lib/apiClient'
import type { RoleSlug, TokenResponse, UserOut } from '@/types/api'

export const authService = {
  register: (payload: { full_name: string; email: string; password: string }) =>
    apiRequest<UserOut>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<TokenResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  logout: () => apiRequest<{ message: string }>('/auth/logout', { method: 'POST' }),

  me: () => apiRequest<UserOut>('/auth/me'),

  forgotPassword: (email: string) =>
    apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: { token: string; new_password: string }) =>
    apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

export const usersService = {
  updateProfile: (payload: { full_name?: string; current_password?: string; new_password?: string }) =>
    apiRequest<UserOut>('/users/me', { method: 'PATCH', body: JSON.stringify(payload) }),

  list: (role?: RoleSlug) => {
    const qs = role ? `?role=${encodeURIComponent(role)}` : ''
    return apiRequest<UserOut[]>(`/users${qs}`)
  },

  createStaff: (payload: { full_name: string; email: string; password: string; role_slug: RoleSlug }) =>
    apiRequest<UserOut>('/users/staff', { method: 'POST', body: JSON.stringify(payload) }),

  updateStaff: (userId: string, payload: { role_slug?: RoleSlug; is_active?: boolean }) =>
    apiRequest<UserOut>(`/users/${userId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
}
