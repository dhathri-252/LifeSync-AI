import React, { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Download,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Sun,
  User as UserIcon,
  Users,
  WifiOff,
  X,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { usePreferences } from '@/contexts/PreferencesContext'
import { notificationsApi } from '@/services/api'
import type { NotificationItem } from '@/types'
import { cn } from '@/utils/clsx'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

export interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Health', href: '/health', icon: HeartPulse },
  { label: 'Education', href: '/education', icon: GraduationCap },
  { label: 'Community', href: '/community', icon: Users },
  { label: 'Safety', href: '/safety', icon: ShieldCheck },
  { label: 'Emergency', href: '/emergency', icon: PhoneCall },
  { label: 'AI Assistant', href: '/ai', icon: MessageCircle },
]

export interface LayoutProps {
  showNav?: boolean
  showFooter?: boolean
}

export function Layout({ showNav = true, showFooter = true }: LayoutProps) {
  const { user, isAuthenticated, isGuest, continueAsGuest, logout } = useAuth()
  const { darkMode, toggleDarkMode, recordVisit } = usePreferences()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [installPrompt, setInstallPrompt] = useState<{
    prompt: () => Promise<void>
  } | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as unknown as { prompt: () => Promise<void> })
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
    }
  }, [])

  useEffect(() => {
    const matched = NAV_ITEMS.find((item) => item.href === location.pathname)
    if (matched) {
      recordVisit(matched.label, matched.href)
    }
    setMobileMenuOpen(false)
    setNotifOpen(false)
  }, [location.pathname, recordVisit])

  useEffect(() => {
    if (!isAuthenticated || isGuest) {
      setNotifications([])
      return
    }
    notificationsApi
      .list()
      .then(setNotifications)
      .catch(() => setNotifications([]))
  }, [isAuthenticated, isGuest, location.pathname])

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    } catch {
      // ignore transient error
    }
  }

  const handleGuestStart = async () => {
    try {
      await continueAsGuest('Guest Explorer')
      navigate('/dashboard')
    } catch {
      navigate('/login')
    }
  }

  const handleInstallPwa = async () => {
    if (!installPrompt) return
    try {
      await installPrompt.prompt()
    } finally {
      setInstallPrompt(null)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-white"
      >
        Skip to main content
      </a>

      {showNav && (
        <header className="safe-top border-b border-border bg-card/90 backdrop-blur-md sticky top-0 z-50">
          {!isOnline && (
            <div
              role="status"
              className="bg-amber-600 text-white text-xs font-medium px-4 py-1.5 flex items-center justify-center gap-2"
            >
              <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>You are offline. Emergency contacts remain accessible; live features resume when connected.</span>
            </div>
          )}
          <div className="max-w-[1400px] mx-auto flex items-center justify-between px-4 sm:px-6 py-3 gap-4">
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <span className="text-lg font-bold text-text-h tracking-tight block leading-none">
                  LifeSync AI
                </span>
                <span className="text-[11px] text-muted hidden sm:block">
                  Everyday Life Simplified
                </span>
              </div>
            </Link>

            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                        isActive
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-muted hover:text-text-h hover:bg-background'
                      )
                    }
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>

            <div className="flex items-center gap-2">
              {installPrompt && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleInstallPwa}
                  className="hidden sm:inline-flex"
                  title="Install LifeSync AI App"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Install
                </Button>
              )}

              <Link
                to="/emergency"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                SOS
              </Link>

              <button
                type="button"
                onClick={toggleDarkMode}
                className="p-2 rounded-xl border border-border bg-card text-muted hover:text-text-h transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                title={darkMode ? 'Light mode' : 'Dark mode'}
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {isAuthenticated && !isGuest && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((prev) => !prev)}
                    className="relative p-2 rounded-xl border border-border bg-card text-muted hover:text-text-h transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-border bg-card shadow-lg p-4 z-50">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-text-h">Notifications</h3>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs text-primary hover:underline font-medium"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p className="text-xs text-muted py-2">No notifications yet.</p>
                      ) : (
                        <ul className="space-y-2 max-h-64 overflow-y-auto">
                          {notifications.slice(0, 6).map((n) => (
                            <li
                              key={n.id}
                              className={cn(
                                'p-2.5 rounded-xl border text-xs',
                                n.is_read
                                  ? 'border-border bg-background/50 text-muted'
                                  : 'border-indigo-200 bg-indigo-50/70 dark:bg-indigo-950/30 text-text'
                              )}
                            >
                              <p className="font-semibold text-text-h">{n.title}</p>
                              <p className="mt-0.5">{n.message}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {isAuthenticated && user ? (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-background text-sm font-medium text-text-h"
                  >
                    <UserIcon className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span className="max-w-[120px] truncate">{user.full_name}</span>
                    {isGuest && <Badge variant="warning">Guest</Badge>}
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="p-2 rounded-xl border border-border text-muted hover:text-rose-600 transition-colors"
                    aria-label="Log out"
                    title="Log out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handleGuestStart}>
                    Guest
                  </Button>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    Sign In
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-xl border border-border bg-card text-text"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-border bg-card px-4 py-4 space-y-2">
              <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium',
                          isActive
                            ? 'bg-primary text-white'
                            : 'bg-background text-text hover:text-primary'
                        )
                      }
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {item.label}
                    </NavLink>
                  )
                })}
              </nav>
              <div className="pt-2 border-t border-border flex flex-wrap gap-2">
                {isAuthenticated && user ? (
                  <>
                    <Link
                      to="/profile"
                      className="flex-1 text-center px-3 py-2 rounded-xl border border-border text-sm font-medium"
                    >
                      Profile ({user.full_name})
                    </Link>
                    <Button variant="outline" size="sm" onClick={logout}>
                      Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="flex-1 text-center px-3 py-2 rounded-xl bg-primary text-white text-sm font-medium"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1 text-center px-3 py-2 rounded-xl border border-border text-sm font-medium"
                    >
                      Register
                    </Link>
                    <Button variant="outline" size="sm" onClick={handleGuestStart}>
                      Guest Mode
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </header>
      )}

      <main id="main-content" className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>

      {showFooter && (
        <footer className="border-t border-border bg-card/80 py-6 mt-auto">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-muted">
            <p>
              <strong className="text-text-h">LifeSync AI</strong> — Free Everyday Assistance
              Platform (Health, Education, Community, Safety &amp; Emergency).
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/safety" className="hover:text-primary transition-colors">
                Scam Checker
              </Link>
              <Link to="/emergency" className="hover:text-primary transition-colors">
                Emergency SOS
              </Link>
              <Link to="/profile" className="hover:text-primary transition-colors">
                Privacy &amp; Accessibility
              </Link>
              <Link to="/privacy" className="hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-primary transition-colors">
                Terms
              </Link>
              <Link to="/support" className="hover:text-primary transition-colors">
                Support
              </Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

export default Layout
