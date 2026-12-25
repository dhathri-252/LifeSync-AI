import React, { useEffect, useState } from 'react'
import { Bookmark, HeartPulse, MapPin, Phone, Stethoscope } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { healthApi, userApi } from '@/services/api'
import type {
  HealthResource,
  HealthcareClinic,
  SymptomGuideResponse,
  WellnessCheckIn,
} from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

export default function HealthPage() {
  const { isAuthenticated, continueAsGuest } = useAuth()
  const [resources, setResources] = useState<HealthResource[]>([])
  const [category, setCategory] = useState('all')
  const [clinics, setClinics] = useState<HealthcareClinic[]>([])
  const [clinicQuery, setClinicQuery] = useState('')

  // Symptom guide state
  const [symptoms, setSymptoms] = useState('')
  const [durationDays, setDurationDays] = useState(1)
  const [ageGroup, setAgeGroup] = useState('adult')
  const [triageResult, setTriageResult] = useState<SymptomGuideResponse | null>(null)
  const [triageLoading, setTriageLoading] = useState(false)
  const [triageError, setTriageError] = useState('')

  // Wellness check-in state
  const [checkins, setCheckins] = useState<WellnessCheckIn[]>([])
  const [moodScore, setMoodScore] = useState(4)
  const [sleepHours, setSleepHours] = useState(7.5)
  const [waterGlasses, setWaterGlasses] = useState(6)
  const [checkinNotes, setCheckinNotes] = useState('')
  const [checkinMessage, setCheckinMessage] = useState('')
  const [savedNotice, setSavedNotice] = useState('')

  useEffect(() => {
    healthApi.getResources(category).then(setResources).catch(() => setResources([]))
  }, [category])

  useEffect(() => {
    healthApi.getDirectory(clinicQuery).then(setClinics).catch(() => setClinics([]))
  }, [clinicQuery])

  useEffect(() => {
    if (!isAuthenticated) {
      setCheckins([])
      return
    }
    healthApi.getCheckins().then(setCheckins).catch(() => setCheckins([]))
  }, [isAuthenticated])

  const handleSymptomSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (symptoms.trim().length < 3) {
      setTriageError('Please describe your symptoms (at least 3 characters).')
      return
    }
    setTriageLoading(true)
    setTriageError('')
    try {
      const res = await healthApi.symptomGuide({
        symptoms: symptoms.trim(),
        duration_days: Number(durationDays),
        age_group: ageGroup,
      })
      setTriageResult(res)
    } catch (err) {
      setTriageError(err instanceof Error ? err.message : 'Unable to run symptom guide.')
    } finally {
      setTriageLoading(false)
    }
  }

  const handleLogCheckin = async (e: React.FormEvent) => {
    e.preventDefault()
    setCheckinMessage('')
    try {
      if (!isAuthenticated) {
        await continueAsGuest('Health Guest')
      }
      const created = await healthApi.createCheckin({
        mood_score: moodScore,
        sleep_hours: sleepHours,
        water_glasses: waterGlasses,
        notes: checkinNotes,
      })
      setCheckins((prev) => [created, ...prev])
      setCheckinNotes('')
      setCheckinMessage('Daily wellness check-in saved!')
    } catch (err) {
      setCheckinMessage(err instanceof Error ? err.message : 'Failed to save check-in.')
    }
  }

  const handleSaveResource = async (item: HealthResource) => {
    try {
      if (!isAuthenticated) {
        await continueAsGuest('Guest Explorer')
      }
      await userApi.saveResource({
        module: 'health',
        resource_id: item.id,
        title: item.title,
        summary: item.summary,
      })
      setSavedNotice(`Saved "${item.title}" to your profile.`)
    } catch (err) {
      setSavedNotice(err instanceof Error ? err.message : 'Could not save resource.')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
            <HeartPulse className="w-7 h-7 text-rose-600" aria-hidden="true" />
            Health &amp; Wellness Assistance
          </h1>
          <p className="text-muted mt-1">
            Non-diagnostic symptom guidance, personal wellness tracking, and trusted clinic listings.
          </p>
        </div>
      </div>

      <Alert variant="info" title="Medical Disclaimer">
        LifeSync AI provides general health education and wellness tracking only. It does not diagnose
        conditions. For emergencies, call <strong>911</strong> (or your local emergency number).
      </Alert>

      {savedNotice && (
        <Alert variant="success">
          {savedNotice}
        </Alert>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" aria-hidden="true" />
              Symptom Guidance Helper
            </CardTitle>
            <CardDescription>
              Describe how you feel to see care-level guidance and warning signs to watch for.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSymptomSubmit} className="space-y-4">
              <div>
                <label htmlFor="symptoms-input" className="block text-sm font-medium mb-1">
                  Symptoms or discomfort
                </label>
                <textarea
                  id="symptoms-input"
                  rows={3}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="e.g., Mild sore throat and low energy since yesterday..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="duration-days" className="block text-sm font-medium mb-1">
                    Duration (days)
                  </label>
                  <input
                    id="duration-days"
                    type="number"
                    min={0}
                    max={365}
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="age-group" className="block text-sm font-medium mb-1">
                    Age group
                  </label>
                  <select
                    id="age-group"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  >
                    <option value="child">Child</option>
                    <option value="adult">Adult</option>
                    <option value="senior">Senior (65+)</option>
                  </select>
                </div>
              </div>
              {triageError && <Alert variant="error">{triageError}</Alert>}
              <Button type="submit" disabled={triageLoading}>
                {triageLoading ? 'Evaluating...' : 'Get Care Guidance'}
              </Button>
            </form>

            {triageResult && (
              <div className="rounded-2xl border border-border bg-background p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-text-h">Recommended Next Step</span>
                  <Badge
                    variant={
                      triageResult.urgency_level === 'urgent_care'
                        ? 'danger'
                        : triageResult.urgency_level === 'schedule_visit'
                          ? 'warning'
                          : 'success'
                    }
                  >
                    {triageResult.urgency_level.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-sm">{triageResult.summary}</p>
                <div>
                  <p className="text-xs font-bold uppercase text-muted mb-1">Supportive Steps</p>
                  <ul className="list-disc pl-4 text-sm space-y-1">
                    {triageResult.self_care_steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-rose-600 mb-1">
                    Seek Immediate Care If You Notice
                  </p>
                  <ul className="list-disc pl-4 text-xs text-muted space-y-1">
                    {triageResult.red_flags.map((rf, i) => (
                      <li key={i}>{rf}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Wellness Check-In</CardTitle>
            <CardDescription>
              Track mood, sleep, and hydration. Automatically starts a guest session if not signed in.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLogCheckin} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="mood-score" className="block text-xs font-medium mb-1">
                    Mood (1-5)
                  </label>
                  <input
                    id="mood-score"
                    type="number"
                    min={1}
                    max={5}
                    value={moodScore}
                    onChange={(e) => setMoodScore(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="sleep-hours" className="block text-xs font-medium mb-1">
                    Sleep (hrs)
                  </label>
                  <input
                    id="sleep-hours"
                    type="number"
                    step="0.5"
                    min={0}
                    max={24}
                    value={sleepHours}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="water-glasses" className="block text-xs font-medium mb-1">
                    Water (glasses)
                  </label>
                  <input
                    id="water-glasses"
                    type="number"
                    min={0}
                    max={30}
                    value={waterGlasses}
                    onChange={(e) => setWaterGlasses(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="checkin-notes" className="block text-xs font-medium mb-1">
                  Quick note (optional)
                </label>
                <input
                  id="checkin-notes"
                  type="text"
                  value={checkinNotes}
                  onChange={(e) => setCheckinNotes(e.target.value)}
                  placeholder="How is your energy today?"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
              <Button type="submit">Save Check-In</Button>
              {checkinMessage && <p className="text-xs font-medium text-emerald-600">{checkinMessage}</p>}
            </form>

            {checkins.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs font-bold uppercase text-muted mb-2">Recent Logs</p>
                <ul className="space-y-2 max-h-48 overflow-y-auto">
                  {checkins.slice(0, 5).map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-background border border-border"
                    >
                      <span>
                        Mood <strong>{entry.mood_score}/5</strong> • Sleep{' '}
                        <strong>{entry.sleep_hours}h</strong> • Water{' '}
                        <strong>{entry.water_glasses}</strong>
                      </span>
                      <span className="text-muted">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-text-h">Health &amp; Wellness Guides</h2>
          <div className="flex flex-wrap gap-2">
            {['all', 'Healthy Lifestyle', 'General Health', 'Mental Wellness'].map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={category === cat ? 'primary' : 'outline'}
                onClick={() => setCategory(cat)}
              >
                {cat === 'all' ? 'All Guides' : cat}
              </Button>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {resources.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div>
                  <Badge variant="primary" className="mb-2">
                    {item.category}
                  </Badge>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.summary}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Bookmark ${item.title}`}
                  onClick={() => handleSaveResource(item)}
                >
                  <Bookmark className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-4 space-y-1 text-sm text-muted">
                  {item.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-xl font-bold text-text-h">Healthcare &amp; Clinic Directory</h2>
          <input
            type="search"
            value={clinicQuery}
            onChange={(e) => setClinicQuery(e.target.value)}
            placeholder="Filter clinics or services..."
            aria-label="Filter healthcare directory"
            className="px-3.5 py-2 rounded-xl border border-border bg-card text-sm w-full sm:w-64"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {clinics.map((clinic) => (
            <Card key={clinic.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{clinic.name}</CardTitle>
                  <Badge variant="info">{clinic.type}</Badge>
                </div>
                <CardDescription>{clinic.hours}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="flex items-center gap-2 text-muted">
                  <MapPin className="w-4 h-4 shrink-0" /> {clinic.address}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 shrink-0 text-primary" />
                  <a href={`tel:${clinic.phone}`} className="font-semibold text-primary hover:underline">
                    {clinic.phone}
                  </a>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {clinic.services.map((svc) => (
                    <Badge key={svc} variant="default">
                      {svc}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
