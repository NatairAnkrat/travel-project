import { apiRequest, authApi } from '../lib/apiClient'
import { serviceUrls } from '../lib/env'
import type { AuthResponse, LoginRequest, Me, RegisterRequest, UserSettings } from './types'

export function register(req: RegisterRequest): Promise<{ user_id: string }> {
  return authApi('/api/v1/auth/register', { method: 'POST', body: req })
}

export function login(req: LoginRequest): Promise<AuthResponse> {
  return authApi('/api/v1/auth/login', { method: 'POST', body: req })
}

export function refresh(refreshToken: string): Promise<AuthResponse> {
  return authApi('/api/v1/auth/refresh', { method: 'POST', body: { refresh_token: refreshToken } })
}

export function logout(refreshToken: string): Promise<void> {
  return authApi('/api/v1/auth/logout', { method: 'POST', body: { refresh_token: refreshToken } })
}

export function getMe(userId: string): Promise<Me> {
  return apiRequest<Me>(serviceUrls.auth, `/api/v1/auth/me?user_id=${encodeURIComponent(userId)}`)
}

export function getSettings(userId: string): Promise<UserSettings> {
  return apiRequest<UserSettings>(serviceUrls.auth, `/api/v1/auth/settings?user_id=${encodeURIComponent(userId)}`)
}

export function updateSettings(userId: string, settings: UserSettings): Promise<UserSettings> {
  return apiRequest<UserSettings>(serviceUrls.auth, '/api/v1/auth/settings', {
    method: 'PATCH',
    body: { userId, ...settings },
  })
}
