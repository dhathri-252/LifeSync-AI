import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'

/**
 * Registers Android hardware back-button navigation when running inside Capacitor.
 * On web browsers or non-native platforms, this hook is a safe no-op.
 */
export function useNativeBackButton(): void {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return
    }

    let listenerHandle: { remove: () => Promise<void> } | null = null

    CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack && location.pathname !== '/dashboard' && location.pathname !== '/login') {
        navigate(-1)
      } else {
        void CapacitorApp.exitApp()
      }
    })
      .then((handle) => {
        listenerHandle = handle
      })
      .catch(() => {
        // Ignore if native bridge is unavailable
      })

    return () => {
      if (listenerHandle) {
        void listenerHandle.remove()
      }
    }
  }, [location.pathname, navigate])
}
