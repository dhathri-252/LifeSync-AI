import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export interface RecentItem {
  label: string
  route: string
  timestamp: string
}

interface PreferencesContextValue {
  darkMode: boolean
  highContrast: boolean
  largeText: boolean
  recentItems: RecentItem[]
  toggleDarkMode: () => void
  setHighContrast: (enabled: boolean) => void
  setLargeText: (enabled: boolean) => void
  recordVisit: (label: string, route: string) => void
}

const PREFS_KEY = 'lifesync_preferences'
const RECENT_KEY = 'lifesync_recent_visits'

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined)

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY)
      return saved ? Boolean(JSON.parse(saved).darkMode) : false
    } catch {
      return false
    }
  })

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY)
      return saved ? Boolean(JSON.parse(saved).highContrast) : false
    } catch {
      return false
    }
  })

  const [largeText, setLargeTextState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY)
      return saved ? Boolean(JSON.parse(saved).largeText) : false
    } catch {
      return false
    }
  })

  const [recentItems, setRecentItems] = useState<RecentItem[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY)
      return saved ? (JSON.parse(saved) as RecentItem[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', darkMode)
    root.classList.toggle('high-contrast', highContrast)
    root.classList.toggle('large-text', largeText)
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ darkMode, highContrast, largeText }))
    } catch {
      // ignore storage errors
    }
  }, [darkMode, highContrast, largeText])

  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), [])
  const setHighContrast = useCallback((enabled: boolean) => setHighContrastState(enabled), [])
  const setLargeText = useCallback((enabled: boolean) => setLargeTextState(enabled), [])

  const recordVisit = useCallback((label: string, route: string) => {
    setRecentItems((prev) => {
      const filtered = prev.filter((item) => item.route !== route)
      const next = [{ label, route, timestamp: new Date().toISOString() }, ...filtered].slice(0, 5)
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  return (
    <PreferencesContext.Provider
      value={{
        darkMode,
        highContrast,
        largeText,
        recentItems,
        toggleDarkMode,
        setHighContrast,
        setLargeText,
        recordVisit,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error('usePreferences must be used inside a PreferencesProvider')
  }
  return ctx
}
