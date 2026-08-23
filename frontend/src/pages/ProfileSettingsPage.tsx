import { useState } from 'react'
import { NotWiredNotice } from '../components/NotWiredNotice'
import { getStoredTheme, setTheme as applyThemeChoice, type Theme } from '../lib/theme'

/**
 * Mostly UI-only. auth-service writes a user_settings row at registration
 * but no service exposes a GET/PATCH for it — distance unit and
 * notifications don't load or save anything. Theme is the one field that
 * actually works: it's applied immediately and saved to this browser only
 * (see src/lib/theme.ts), independent of the backend gap.
 */
export function ProfileSettingsPage() {
  const [themeChoice, setThemeChoice] = useState<Theme>(getStoredTheme())
  const [distanceUnit, setDistanceUnit] = useState('km')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)

  function handleThemeChange(value: Theme) {
    setThemeChoice(value)
    applyThemeChoice(value)
  }

  return (
    <div className="page">
      <h1>Profile settings</h1>
      <NotWiredNotice>
        there is no GET/PATCH endpoint for <code>user_settings</code> anywhere in the backend, so distance unit and
        notifications below don't load or save anything. Theme is the exception — it applies immediately and
        persists in this browser (not the backend), since it doesn't need a server round-trip to work.
      </NotWiredNotice>

      <form className="form-card" onSubmit={(e) => e.preventDefault()}>
        <label>
          Theme
          <select value={themeChoice} onChange={(e) => handleThemeChange(e.target.value as Theme)}>
            <option value="system">system</option>
            <option value="light">light</option>
            <option value="dark">dark</option>
          </select>
        </label>
        <label>
          Distance unit
          <select value={distanceUnit} onChange={(e) => setDistanceUnit(e.target.value)}>
            <option value="km">km</option>
            <option value="mi">mi</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={emailNotifications} onChange={(e) => setEmailNotifications(e.target.checked)} />
          Email notifications
        </label>
        <label>
          <input type="checkbox" checked={pushNotifications} onChange={(e) => setPushNotifications(e.target.checked)} />
          Push notifications
        </label>
        <button type="submit" disabled>
          Save (disabled — distance unit / notifications aren't wired up)
        </button>
      </form>
    </div>
  )
}
