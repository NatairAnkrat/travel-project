// Manual theme override, layered on top of the OS-level prefers-color-scheme
// default (see the :root[data-theme] rules in index.css). This is a
// client-side-only preference, not persisted to a backend — there's no
// user_settings endpoint to save it to (see ProfileSettingsPage).
export type Theme = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'travel.theme'

export function getStoredTheme(): Theme {
  const value = localStorage.getItem(STORAGE_KEY)
  return value === 'light' || value === 'dark' ? value : 'system'
}

export function applyTheme(theme: Theme): void {
  if (theme === 'system') {
    document.documentElement.removeAttribute('data-theme')
  } else {
    document.documentElement.setAttribute('data-theme', theme)
  }
}

export function setTheme(theme: Theme): void {
  if (theme === 'system') {
    localStorage.removeItem(STORAGE_KEY)
  } else {
    localStorage.setItem(STORAGE_KEY, theme)
  }
  applyTheme(theme)
}
