import { authApi } from '../lib/apiClient'
import type { ReferenceItem } from './types'

// Both live on auth-service at the bare /api/v1/* prefix (not /api/v1/auth/*
// like the rest of auth-service — see docs/openapi/auth-service.yaml).
// Neither takes a query param — they return the full table.

export function listLanguages(): Promise<ReferenceItem[]> {
  return authApi('/api/v1/languages')
}

export function listCurrencies(): Promise<ReferenceItem[]> {
  return authApi('/api/v1/currencies')
}
