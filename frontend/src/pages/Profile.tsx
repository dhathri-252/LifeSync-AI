import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Eye, Lock, Save, Trash2, User as UserIcon } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { usePreferences } from '@/contexts/PreferencesContext'
import { userApi } from '@/services/api'
import type { SavedResource } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

export default function ProfilePage() {
  const { user, isAuthenticated, isGuest, refreshUser, continueAsGuest } = useAuth()
  const { highContrast, largeText, setHighContrast, setLargeText } = usePreferences()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [bio, setBio] = useState('')
  const [privacyLocation, setPrivacyLocation] = useState(false)
  const [privacyHistory, setPrivacyHistory] = useState(true)
  const [saved, setSaved] = useState<SavedResource[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    setFullName(user.full_name)
    setPhone(user.profile?.phone || '')
    setLocation(user.profile?.location || '')
    setEmergencyName(user.profile?.emergency_contact_name || '')
    setEmergencyPhone(user.profile?.emergency_contact_phone || '')
    setBio(user.profile?.bio || '')
    setPrivacyLocation(Boolean(user.profile?.privacy_share_location))
    setPrivacyHistory(user.profile?.privacy_save_history ?? true)

    userApi.getSaved().then(setSaved).catch(() => setSaved([]))
  }, [user])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) return
    setSaving(true)
    setMessage('')
    setError('')
    try {
      await userApi.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        location: location.trim(),
        emergency_contact_name: emergencyName.trim(),
        emergency_contact_phone: emergencyPhone.trim(),
        bio: bio.trim(),
        accessibility_high_contrast: highContrast,
        accessibility_large_text: largeText,
        privacy_share_location: privacyLocation,
        privacy_save_history: privacyHistory,
      })
      await refreshUser()
      setMessage('Profile, accessibility, and privacy settings updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveSaved = async (id: number) => {
    try {
      await userApi.deleteSaved(id)
      setSaved((prev) => prev.filter((item) => item.id !== id))
    } catch {
      // ignore error
    }
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile &amp; Preferences</CardTitle>
            <CardDescription>
              Sign in or start a Guest session to manage personal preferences, emergency contacts,
              accessibility options, and saved resources.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link
              to="/login"
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium"
            >
              Create Account
            </Link>
            <Button variant="outline" onClick={() => continueAsGuest('Guest Explorer')}>
              Start Guest Session
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
            <UserIcon className="w-7 h-7 text-primary" aria-hidden="true" />
            Profile, Accessibility &amp; Privacy
          </h1>
          <p className="text-muted mt-1">{user.email}</p>
        </div>
        <Badge variant={isGuest ? 'warning' : 'success'}>
          {isGuest ? 'Guest Account' : 'Registered Member'}
        </Badge>
      </div>

      {isGuest && (
        <Alert variant="info" title="Guest Mode Active">
          You are currently browsing as a guest.{' '}
          <Link to="/register" className="underline font-semibold">
            Register a permanent account
          </Link>{' '}
          anytime to keep your data across devices.
        </Alert>
      )}

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <form onSubmit={handleSaveProfile} className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal &amp; Emergency Contact Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-medium mb-1">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="profile-phone" className="block text-xs font-medium mb-1">
                  Phone
                </label>
                <input
                  id="profile-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label htmlFor="profile-location" className="block text-xs font-medium mb-1">
                  Neighborhood / City
                </label>
                <input
                  id="profile-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="emg-contact-name" className="block text-xs font-medium mb-1">
                  Emergency Contact Name
                </label>
                <input
                  id="emg-contact-name"
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label htmlFor="emg-contact-phone" className="block text-xs font-medium mb-1">
                  Emergency Contact Phone
                </label>
                <input
                  id="emg-contact-phone"
                  type="text"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="profile-bio" className="block text-xs font-medium mb-1">
                Personal Notes
              </label>
              <textarea
                id="profile-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary" /> Accessibility Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span>High Contrast Mode</span>
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="rounded border-border"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Larger Reading Text</span>
                <input
                  type="checkbox"
                  checked={largeText}
                  onChange={(e) => setLargeText(e.target.checked)}
                  className="rounded border-border"
                />
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-600" /> Privacy Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Save AI &amp; scam check history</span>
                <input
                  type="checkbox"
                  checked={privacyHistory}
                  onChange={(e) => setPrivacyHistory(e.target.checked)}
                  className="rounded border-border"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Pre-fill neighborhood location in reports</span>
                <input
                  type="checkbox"
                  checked={privacyLocation}
                  onChange={(e) => setPrivacyLocation(e.target.checked)}
                  className="rounded border-border"
                />
              </label>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save All Preferences'}
          </Button>
        </div>
      </form>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-primary" /> Saved Resources ({saved.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {saved.length === 0 ? (
            <p className="text-sm text-muted">
              Bookmark guides from Health or Education to access them quickly here.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {saved.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <Badge variant="primary" className="mb-1">
                      {item.module}
                    </Badge>
                    <p className="text-sm font-semibold text-text-h">{item.title}</p>
                    <p className="text-xs text-muted">{item.summary}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveSaved(item.id)}
                    aria-label={`Remove ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
