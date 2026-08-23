import { travelApi } from '../lib/apiClient'
import type { CityView } from './types'

export function searchCities(query: string): Promise<CityView[]> {
  return travelApi(`/api/v1/cities?query=${encodeURIComponent(query)}`)
}
