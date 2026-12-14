import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/apiClient'
import { useToast } from '../toast/ToastContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await login({ login: loginId, password })
      // Always land on the groups list after login, not back on whatever
      // deep link (e.g. a specific group) bounced the user to /login.
      navigate('/groups', { replace: true })
    } catch (err) {
      showToast(err instanceof ApiError && err.status === 401 ? 'Invalid login or password' : 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page auth-centered">
      <form onSubmit={handleSubmit} className="form-card">
        <div>
          <h2 style={{ fontSize: 34, margin: '0 0 8px', lineHeight: 1.1 }}>Welcome back.</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-neutral-400)' }}>
            Log in and we'll pick up your trip where you left it.
          </p>
        </div>
        <div className="field">
          <label htmlFor="loginId">Login or email</label>
          <input id="loginId" value={loginId} onChange={(e) => setLoginId(e.target.value)} required autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        <button type="submit" className="btn btn-primary btn-block" style={{ paddingBlock: 14, fontSize: 16 }} disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-neutral-500)' }}>
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  )
}
