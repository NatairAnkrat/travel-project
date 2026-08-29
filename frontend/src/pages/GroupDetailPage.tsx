import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import * as groupsApi from '../api/groups'
import * as travelsApi from '../api/travels'
import { useToast } from '../toast/ToastContext'
import { SkeletonGroup } from '../components/Skeleton'

export function GroupDetailPage() {
  const { groupId } = useParams<{ groupId: string }>()
  const { userId } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const groupsQuery = useQuery({
    queryKey: ['groups', userId],
    queryFn: () => groupsApi.listGroups(userId!),
    enabled: !!userId,
  })
  const groupName = groupsQuery.data?.find((g) => g.id === groupId)?.name

  const membersQuery = useQuery({
    queryKey: ['group-members', groupId],
    queryFn: () => groupsApi.listMembers(groupId!),
    enabled: !!groupId,
  })

  const travelsQuery = useQuery({
    queryKey: ['group-travels', groupId, userId],
    queryFn: () => travelsApi.listTravels(groupId!, userId!),
    enabled: !!groupId && !!userId,
  })

  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const [lastInviteToken, setLastInviteToken] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDeleteTravel(travelId: string, title: string) {
    if (!userId) return
    if (!window.confirm(`Delete "${title}"? This permanently removes the travel and its generated plans.`)) return
    setDeletingId(travelId)
    try {
      await travelsApi.deleteTravel(travelId, userId)
      await queryClient.invalidateQueries({ queryKey: ['group-travels', groupId, userId] })
      showToast('Travel deleted', 'success')
    } catch {
      showToast('Failed to delete travel')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleInvite(e: FormEvent) {
    e.preventDefault()
    if (!groupId || !userId) return
    setInviting(true)
    try {
      const { invitation_token } = await groupsApi.inviteMember(groupId, { email: inviteEmail, created_by: userId })
      setLastInviteToken(invitation_token)
      showToast('Invitation sent', 'success')
      setInviteEmail('')
    } catch {
      showToast('Failed to invite — you may not be a member of this group')
    } finally {
      setInviting(false)
    }
  }

  async function handleLeave() {
    if (!groupId || !userId) return
    try {
      await groupsApi.leaveGroup(groupId, userId)
      navigate('/groups')
    } catch {
      showToast("Failed to leave — group owners cannot leave (transfer ownership isn't supported by the backend)")
    }
  }

  if (!groupId) return null

  return (
    <div className="page">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          flexWrap: 'wrap',
          marginBottom: 'var(--space-4)',
        }}
      >
        <h1 style={{ margin: 0 }}>{groupName ?? 'Group'} members</h1>
        <button type="button" onClick={() => navigate('/groups')}>
          ← Back to groups
        </button>
      </div>

      {membersQuery.isLoading && <SkeletonGroup lines={3} />}
      {membersQuery.isError && <p className="error">Failed to load members</p>}
      {membersQuery.data?.length === 0 && <p className="empty-state">No members yet.</p>}
      {membersQuery.data && membersQuery.data.length > 0 && (
        <ul className="list">
          {membersQuery.data.map((m) => (
            <li key={m.userId}>
              {m.login} — {m.roleCode} ({m.status})
            </li>
          ))}
        </ul>
      )}

      <section className="card">
        <h2>Invite by email</h2>
        <form onSubmit={handleInvite}>
          <label>
            Email
            <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
          </label>
          <button type="submit" disabled={inviting}>
            {inviting ? 'Inviting…' : 'Invite'}
          </button>
        </form>
        {lastInviteToken && (
          <p>
            Invitation token (share this with the invitee): <code>{lastInviteToken}</code>
          </p>
        )}
      </section>

      <section className="card" style={{ marginTop: 'var(--space-5)' }}>
        <h2>Past travels</h2>
        {travelsQuery.isLoading && <SkeletonGroup lines={3} />}
        {travelsQuery.isError && <p className="error">Failed to load travels</p>}
        {travelsQuery.data?.length === 0 && <p className="empty-state">No travels planned yet.</p>}
        {travelsQuery.data && travelsQuery.data.length > 0 && (
          <ul className="list">
            {travelsQuery.data.map((t) => (
              <li key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <span>
                  <strong>{t.title}</strong> — {t.startDate} to {t.endDate} ({t.status}){' '}
                  {t.latestJobId ? (
                    <Link to={`/travels/${t.id}/status/generation/${t.latestJobId}`}>View plan</Link>
                  ) : (
                    <span className="info-note" style={{ display: 'inline' }}>
                      generation was never started for this version
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  style={{ marginLeft: 'auto' }}
                  onClick={() => handleDeleteTravel(t.id, t.title)}
                  disabled={deletingId === t.id}
                >
                  {deletingId === t.id ? 'Deleting…' : 'Delete'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="actions">
        <Link to={`/groups/${groupId}/travels/new`}>
          <button type="button" className="primary">
            Plan a travel with this group
          </button>
        </Link>
        <button type="button" onClick={handleLeave}>
          Leave group
        </button>
        <button type="button" onClick={() => queryClient.invalidateQueries({ queryKey: ['group-members', groupId] })}>
          Refresh members
        </button>
      </div>
    </div>
  )
}
