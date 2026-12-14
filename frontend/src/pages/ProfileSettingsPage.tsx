import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import * as authApi from '../api/auth'
import { useToast } from '../toast/ToastContext'
import { SkeletonGroup } from '../components/Skeleton'
import { getStoredTheme, setTheme as applyThemeChoice, type Theme } from '../lib/theme'

/**
 * Account section shows the caller's real details (GET /api/v1/auth/me).
 * Preferences (distance unit + notifications) load and save through
 * GET/PATCH /api/v1/auth/settings. Theme stays browser-local (see
 * src/lib/theme.ts) — it doesn't need a server round-trip to apply.
 */
export function ProfileSettingsPage() {
  const { userId } = useAuth()
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const meQuery = useQuery({
    queryKey: ['me', userId],
    queryFn: () => authApi.getMe(userId!),
    enabled: !!userId,
  })

  const settingsQuery = useQuery({
    queryKey: ['user-settings', userId],
    queryFn: () => authApi.getSettings(userId!),
    enabled: !!userId,
  })

  const [themeChoice, setThemeChoice] = useState<Theme>(getStoredTheme())
  const [distanceUnit, setDistanceUnit] = useState('km')
  const [saving, setSaving] = useState(false)

  // Seed the local form state once the saved settings arrive.
  useEffect(() => {
    if (settingsQuery.data) setDistanceUnit(settingsQuery.data.distanceUnit)
  }, [settingsQuery.data])

  function handleThemeChange(value: Theme) {
    setThemeChoice(value)
    applyThemeChoice(value)
  }

  const saved = settingsQuery.data
  const dirty = !!saved && saved.distanceUnit !== distanceUnit

  async function handleSave() {
    if (!userId || !saved) return
    setSaving(true)
    try {
      // Notification flags aren't surfaced in the UI (nothing sends
      // notifications yet), so carry their stored values through unchanged.
      await authApi.updateSettings(userId, {
        distanceUnit,
        emailNotifications: saved.emailNotifications,
        pushNotifications: saved.pushNotifications,
      })
      await queryClient.invalidateQueries({ queryKey: ['user-settings', userId] })
      showToast('Preferences saved', 'success')
    } catch {
      showToast('Failed to save preferences')
    } finally {
      setSaving(false)
    }
  }

  const me = meQuery.data
  const fullName = me ? [me.firstName, me.lastName].filter(Boolean).join(' ') : ''
  const fmtDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'
  const initials =
    (fullName || me?.login || '?')
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()

  const settingsLoading = settingsQuery.isLoading

  return (
    <div className="page">
      <h1>Profile</h1>

      <section className="card">
        <h2>Account</h2>
        {meQuery.isLoading && <SkeletonGroup lines={3} />}
        {meQuery.isError && <p className="error">Couldn't load your account details</p>}
        {me && (
          <div className="profile-head">
            <span className="avatar" aria-hidden>
              {initials}
            </span>
            <div>
              <div className="profile-name">{fullName || me.login}</div>
              <div className="info-note" style={{ padding: 0 }}>@{me.login}</div>
            </div>
          </div>
        )}
        {me && (
          <dl className="kv">
            <dt>Email</dt>
            <dd>{me.email}</dd>
            <dt>Member since</dt>
            <dd>{fmtDate(me.createdAt)}</dd>
            <dt>Last login</dt>
            <dd>{fmtDate(me.lastLogin)}</dd>
          </dl>
        )}
      </section>

      <section className="card" style={{ marginTop: 'var(--space-5)' }}>
        <h2>Preferences</h2>
        <label>
          Theme
          <select value={themeChoice} onChange={(e) => handleThemeChange(e.target.value as Theme)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        {settingsQuery.isError && <p className="error">Couldn't load your saved preferences</p>}

        <label>
          Distance unit
          <select
            value={distanceUnit}
            onChange={(e) => setDistanceUnit(e.target.value)}
            disabled={settingsLoading}
          >
            <option value="km">Kilometres</option>
            <option value="mi">Miles</option>
          </select>
        </label>

        <button type="button" className="primary" onClick={handleSave} disabled={!dirty || saving}>
          {saving ? 'Saving…' : 'Save preferences'}
        </button>
      </section>
    </div>
  )
}
