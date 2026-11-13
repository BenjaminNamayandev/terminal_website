import { useSyncExternalStore } from 'react'

// Dark is the default; light is opt-in and remembered per browser. The inline
// script in index.html applies a saved choice before first paint (it uses the
// same storage key), so light-mode visitors never get a flash of dark.
const STORAGE_KEY = 'theme'
const listeners = new Set()

export function getTheme() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function setTheme(theme) {
  const root = document.documentElement
  if (theme === 'light') root.dataset.theme = 'light'
  else delete root.dataset.theme

  try {
    if (theme === 'light') localStorage.setItem(STORAGE_KEY, 'light')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage blocked (private mode etc.): still switch for this visit.
  }

  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme)
}
