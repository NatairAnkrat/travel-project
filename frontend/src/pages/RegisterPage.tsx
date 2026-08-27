import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/apiClient'
import { useToast } from '../toast/ToastContext'
import { SearchSelect } from '../components/SearchSelect'
import * as referenceApi from '../api/reference'
import type { ReferenceItem } from '../api/types'

const emptyForm = {
  login: '',
  password: '',
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [form, setForm] = useState(emptyForm)
  const [language, setLanguage] = useState<ReferenceItem | null>(null)
  const [currency, setCurrency] = useState<ReferenceItem | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const languagesQuery = useQuery({ queryKey: ['languages'], queryFn: referenceApi.listLanguages })
  const currenciesQuery = useQuery({ queryKey: ['currencies'], queryFn: referenceApi.listCurrencies })
  const referenceLoading = languagesQuery.isLoading || currenciesQuery.isLoading
  const referenceFailed = languagesQuery.isError || currenciesQuery.isError

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!language || !currency) return
    setSubmitting(true)
    try {
      await register({
        login: form.login,
        password: form.password,
        email: form.email,
        phone: form.phone || null,
        first_name: form.firstName,
        last_name: form.lastName,
        language_id: language.id,
        currency_id: currency.id,
        timezone: form.timezone,
      })
      showToast('Account created — log in to continue', 'success')
      navigate('/login')
    } catch (err) {
      showToast(err instanceof ApiError && err.status === 409 ? 'Login or email already in use' : 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page auth-centered">
    <form onSubmit={handleSubmit} className="form-card">
      <h2 style={{ fontSize: 34, margin: '0 0 4px' }}>Create your account</h2>
      <label>
        Login
        <input value={form.login} onChange={(e) => set('login', e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
      </label>
      <label>
        Password
        <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} required minLength={8} />
      </label>
      <label>
        Phone (optional)
        <input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
      </label>
      <label>
        First name
        <input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} required />
      </label>
      <label>
        Last name
        <input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} required />
      </label>

      {referenceFailed && (
        <p className="error">Couldn't load languages/currencies — auth-service may be down. Reload to retry.</p>
      )}
      <label>
        Language
        <SearchSelect
          items={languagesQuery.data ?? []}
          value={language}
          onChange={setLanguage}
          getLabel={(l) => l.name}
          getKey={(l) => l.id}
          loading={referenceLoading}
          placeholder="Search for a language…"
        />
      </label>
      <label>
        Currency
        <SearchSelect
          items={currenciesQuery.data ?? []}
          value={currency}
          onChange={setCurrency}
          getLabel={(c) => `${c.name} (${c.code})`}
          getKey={(c) => c.id}
          loading={referenceLoading}
          placeholder="Search for a currency…"
        />
      </label>

      <button type="submit" className="btn btn-primary btn-block" style={{ paddingBlock: 12 }} disabled={submitting || !language || !currency}>
        {submitting ? 'Registering…' : 'Register'}
      </button>
    </form>
    </div>
  )
}
