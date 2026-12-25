import React, { useCallback, useEffect, useState } from 'react'
import { MapPin, Search, ThumbsUp, Users } from 'lucide-react'
import { communityApi } from '@/services/api'
import type { CommunityStats, Complaint, ComplaintPriority, ComplaintStatus } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

const CATEGORIES = [
  'Infrastructure',
  'Sanitation',
  'Water & Drainage',
  'Public Safety',
  'Parks & Transit',
]

const STATUS_BADGE: Record<ComplaintStatus, 'warning' | 'info' | 'primary' | 'success'> = {
  open: 'warning',
  in_review: 'info',
  in_progress: 'primary',
  resolved: 'success',
}

export default function CommunityPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [stats, setStats] = useState<CommunityStats | null>(null)
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterQuery, setFilterQuery] = useState('')

  // Report form
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [location, setLocation] = useState('')
  const [priority, setPriority] = useState<ComplaintPriority>('medium')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [createdComplaint, setCreatedComplaint] = useState<Complaint | null>(null)

  // Tracking lookup
  const [trackCode, setTrackCode] = useState('')
  const [tracked, setTracked] = useState<Complaint | null>(null)
  const [trackError, setTrackError] = useState('')

  const loadData = useCallback(async () => {
    try {
      const [listRes, statsRes] = await Promise.all([
        communityApi.getComplaints({
          category: filterCategory,
          status: filterStatus,
          q: filterQuery,
        }),
        communityApi.getStats(),
      ])
      setComplaints(listRes)
      setStats(statsRes)
    } catch {
      // ignore initial load error
    }
  }, [filterCategory, filterStatus, filterQuery])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 5 || description.trim().length < 10 || location.trim().length < 3) {
      setSubmitError('Please fill out a clear title (5+ chars), location, and description (10+ chars).')
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      const created = await communityApi.createComplaint({
        title: title.trim(),
        category,
        location: location.trim(),
        priority,
        description: description.trim(),
      })
      setCreatedComplaint(created)
      setTracked(created)
      setTrackCode(created.tracking_code)
      setTitle('')
      setLocation('')
      setDescription('')
      await loadData()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit issue.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trackCode.trim()) return
    setTrackError('')
    try {
      const res = await communityApi.trackComplaint(trackCode.trim())
      setTracked(res)
    } catch (err) {
      setTracked(null)
      setTrackError(err instanceof Error ? err.message : 'Tracking code not found.')
    }
  }

  const handleUpvote = async (id: number) => {
    try {
      const updated = await communityApi.upvoteComplaint(id)
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)))
      if (tracked?.id === id) setTracked(updated)
    } catch {
      // ignore error
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
          <Users className="w-7 h-7 text-sky-600" aria-hidden="true" />
          Community Issue Reporting &amp; Tracking
        </h1>
        <p className="text-muted mt-1">
          Submit neighborhood civic issues, receive an instant tracking code, and follow progress.
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted uppercase font-semibold">Total Issues</p>
            <p className="text-2xl font-bold text-text-h mt-1">{stats.total}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted uppercase font-semibold">Open / In Review</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {stats.open + stats.in_review}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted uppercase font-semibold">In Progress</p>
            <p className="text-2xl font-bold text-primary mt-1">{stats.in_progress}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted uppercase font-semibold">Resolved</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.resolved}</p>
          </Card>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Report a Civic Issue</CardTitle>
            <CardDescription>
              Log infrastructure, sanitation, water, or safety issues in your area.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label htmlFor="issue-title" className="block text-sm font-medium mb-1">
                  Issue Title
                </label>
                <input
                  id="issue-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Streetlight out near Elm & 2nd Ave"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="issue-category" className="block text-sm font-medium mb-1">
                    Category
                  </label>
                  <select
                    id="issue-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="issue-priority" className="block text-sm font-medium mb-1">
                    Priority
                  </label>
                  <select
                    id="issue-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="issue-location" className="block text-sm font-medium mb-1">
                  Location / Landmark
                </label>
                <input
                  id="issue-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Street intersection or neighborhood landmark"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label htmlFor="issue-description" className="block text-sm font-medium mb-1">
                  Details
                </label>
                <textarea
                  id="issue-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the problem and any safety impact..."
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm"
                />
              </div>
              {submitError && <Alert variant="error">{submitError}</Alert>}
              {createdComplaint && (
                <Alert variant="success" title="Report Submitted">
                  Tracking Code: <strong className="font-mono">{createdComplaint.tracking_code}</strong>
                </Alert>
              )}
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Issue Report'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Track Complaint Status</CardTitle>
            <CardDescription>
              Enter a tracking code (e.g., LS-2026-1001) or click any issue below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="LS-2026-1001"
                aria-label="Complaint tracking code"
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-mono uppercase"
              />
              <Button type="submit">
                <Search className="w-4 h-4" /> Track
              </Button>
            </form>

            {trackError && <Alert variant="error">{trackError}</Alert>}

            {tracked ? (
              <div className="rounded-2xl border border-border bg-background p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {tracked.tracking_code}
                  </span>
                  <Badge variant={STATUS_BADGE[tracked.status]}>
                    {tracked.status.replace('_', ' ')}
                  </Badge>
                </div>
                <h4 className="font-bold text-text-h">{tracked.title}</h4>
                <p className="text-xs text-muted flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {tracked.location} • {tracked.category}
                </p>
                <p className="text-sm">{tracked.description}</p>
                <div className="pt-2 border-t border-border space-y-2">
                  <p className="text-xs font-bold uppercase text-muted">Status Timeline</p>
                  <ul className="space-y-2">
                    {tracked.updates.map((upd) => (
                      <li key={upd.id} className="text-xs border-l-2 border-primary pl-3">
                        <span className="font-semibold uppercase">
                          {upd.status.replace('_', ' ')}
                        </span>{' '}
                        — {upd.note}
                        <span className="block text-[11px] text-muted">
                          {upd.updated_by} • {new Date(upd.created_at).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Tip: Try tracking <code className="font-mono text-primary">LS-2026-1001</code> to
                see an active repair timeline.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-text-h">Neighborhood Issues Board</h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full sm:w-auto min-w-0 px-3 py-2 rounded-xl border border-border bg-card text-sm"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter by status"
              className="w-full sm:w-auto min-w-0 px-3 py-2 rounded-xl border border-border bg-card text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_review">In Review</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter issues..."
              aria-label="Search community issues"
              className="w-full sm:w-auto min-w-0 px-3 py-2 rounded-xl border border-border bg-card text-sm"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {complaints.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs text-primary font-semibold">
                    {item.tracking_code}
                  </span>
                  <Badge variant={STATUS_BADGE[item.status]}>{item.status.replace('_', ' ')}</Badge>
                </div>
                <CardTitle className="text-base">{item.title}</CardTitle>
                <CardDescription className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" /> {item.location}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted line-clamp-3">{item.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpvote(item.id)}
                    aria-label={`Upvote ${item.title}`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> {item.upvotes}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setTrackCode(item.tracking_code)
                      setTracked(item)
                    }}
                  >
                    Inspect Timeline
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
