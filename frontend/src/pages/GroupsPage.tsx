import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import * as groupsApi from '../api/groups'
import { ApiError } from '../lib/apiClient'
import { SkeletonGroup } from '../components/Skeleton'
import { useToast } from '../toast/ToastContext'

// Maps the backend's {error} code for a failed invite-accept to a message that
// tells the user which of the several failure cases actually happened.
function acceptInviteError(e: unknown): { text: string; kind: 'error' | 'success' } {
  const code = e instanceof ApiError ? (e.body as { error?: string } | null)?.error : undefined
  switch (code) {
    case 'already_member':
      return { text: "You're already a member of this group", kind: 'success' }
    case 'already_used':
      return { text: 'This invitation has already been used', kind: 'error' }
    case 'expired':
      return { text: 'This invitation has expired — ask for a new one', kind: 'error' }
    case 'declined':
      return { text: 'This invitation was declined', kind: 'error' }
    case 'not_found':
      return { text: 'Invitation not found — double-check the token', kind: 'error' }
    default:
      return { text: 'Failed to accept invitation', kind: 'error' }
  }
}

export function GroupsPage() {
  const { userId } = useAuth()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const groupsQuery = useQuery({
    queryKey: ['groups', userId],
    queryFn: () => groupsApi.listGroups(userId!),
    enabled: !!userId,
  })

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)

  const [inviteToken, setInviteToken] = useState('')
  const [joining, setJoining] = useState(false)

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!userId) return
    setCreating(true)
    try {
      await groupsApi.createGroup({ name, description: description || null, created_by: userId })
      await queryClient.invalidateQueries({ queryKey: ['groups', userId] })
      showToast(`Group "${name}" created`, 'success')
      setName('')
      setDescription('')
    } catch {
      showToast('Failed to create group')
    } finally {
      setCreating(false)
    }
  }

  async function handleAcceptInvite(e: FormEvent) {
    e.preventDefault()
    if (!userId) return
    setJoining(true)
    try {
      await groupsApi.acceptInvitation(inviteToken, userId)
      await queryClient.invalidateQueries({ queryKey: ['groups', userId] })
      showToast('Invitation accepted', 'success')
      setInviteToken('')
    } catch (e) {
      // "already_member" refreshes the list too — the group may now be visible.
      await queryClient.invalidateQueries({ queryKey: ['groups', userId] })
      const { text, kind } = acceptInviteError(e)
      showToast(text, kind)
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className="page">
      <h1>Your groups</h1>

      {groupsQuery.isLoading && <SkeletonGroup lines={3} />}
      {groupsQuery.isError && <p className="error">Failed to load your groups</p>}
      {groupsQuery.data?.length === 0 && <p className="empty-state">No groups yet — create one below.</p>}
      {groupsQuery.data && groupsQuery.data.length > 0 && (
        <ul className="list">
          {groupsQuery.data.map((g) => (
            <li key={g.id}>
              <Link to={`/groups/${g.id}`}>{g.name}</Link> <span className="info-note" style={{ display: 'inline' }}>({g.roleCode})</span>
            </li>
          ))}
        </ul>
      )}

      <section className="card">
        <h2>Create a group</h2>
        <form onSubmit={handleCreate}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Description
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <button type="submit" disabled={creating}>
            {creating ? 'Creating…' : 'Create group'}
          </button>
        </form>
      </section>

      <section className="card" style={{ marginTop: 'var(--space-5)' }}>
        <h2>Accept an invitation</h2>
        <form onSubmit={handleAcceptInvite}>
          <label>
            Invitation token
            <input value={inviteToken} onChange={(e) => setInviteToken(e.target.value)} required placeholder="uuid from an invite link" />
          </label>
          <button type="submit" disabled={joining}>
            {joining ? 'Joining…' : 'Accept'}
          </button>
        </form>
      </section>
    </div>
  )
}
