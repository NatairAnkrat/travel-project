import { travelApi } from '../lib/apiClient'
import type { CastVoteRequest, VoteView } from './types'

// Proxied verbatim by travel-service to recommendation-service — see
// docs/openapi/travel-service.yaml.

export function castVote(itineraryId: string, req: CastVoteRequest): Promise<{ status: string }> {
  return travelApi(`/api/v1/itineraries/${itineraryId}/votes`, { method: 'POST', body: req })
}

export function listVotes(itineraryId: string): Promise<VoteView[]> {
  return travelApi(`/api/v1/itineraries/${itineraryId}/votes`)
}
