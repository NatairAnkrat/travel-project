import { travelApi } from '../lib/apiClient'
import type {
  CreateTravelRequest,
  CreateTravelResponse,
  EditCreatedResponse,
  EditRequest,
  GenerationStatus,
  TravelSummary,
} from './types'

export function createTravel(req: CreateTravelRequest): Promise<CreateTravelResponse> {
  return travelApi('/api/v1/travels', { method: 'POST', body: req })
}

export function listTravels(groupId: string, userId: string): Promise<TravelSummary[]> {
  return travelApi(`/api/v1/travels?group_id=${encodeURIComponent(groupId)}&user_id=${encodeURIComponent(userId)}`)
}

export function deleteTravel(travelId: string, userId: string): Promise<void> {
  return travelApi(`/api/v1/travels/${travelId}?user_id=${encodeURIComponent(userId)}`, { method: 'DELETE' })
}

export function getGenerationStatus(jobId: string): Promise<GenerationStatus> {
  return travelApi(`/api/v1/travels/generation/${jobId}`)
}

export function editTravel(travelId: string, req: EditRequest): Promise<EditCreatedResponse> {
  return travelApi(`/api/v1/travels/${travelId}/edit`, { method: 'POST', body: req })
}

export function getEditStatus(jobId: string): Promise<GenerationStatus> {
  return travelApi(`/api/v1/edits/${jobId}`)
}
