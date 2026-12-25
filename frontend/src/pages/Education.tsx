import React, { useEffect, useState } from 'react'
import { Bookmark, BookmarkCheck, CheckCircle2, Circle, GraduationCap, Lightbulb, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { educationApi, userApi } from '@/services/api'
import type { EducationResource, StudyTask, StudyTip } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

const SUBJECTS = ['all', 'Technology', 'Life Skills', 'Digital Safety', 'Mathematics', 'Communication']

export default function EducationPage() {
  const { isAuthenticated, isGuest, loading: authLoading, continueAsGuest } = useAuth()
  const [subject, setSubject] = useState('all')
  const [search, setSearch] = useState('')
  const [resources, setResources] = useState<EducationResource[]>([])
  const [tips, setTips] = useState<StudyTip[]>([])
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState('')
  const [taskTitle, setTaskTitle] = useState('')
  const [taskSubject, setTaskSubject] = useState('Technology')
  const [taskNotes, setTaskNotes] = useState('')
  const [savedGuides, setSavedGuides] = useState<Record<string, number>>({})
  const [savingGuideId, setSavingGuideId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ variant: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    educationApi.getResources(subject, search).then(setResources).catch(() => setResources([]))
  }, [subject, search])

  useEffect(() => {
    educationApi.getStudyTips().then(setTips).catch(() => setTips([]))
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      setTasks([])
      setTasksError('')
      setSavedGuides({})
      return
    }
    setTasksLoading(true)
    setTasksError('')
    educationApi
      .getPlan()
      .then((fetched) => {
        setTasks((prev) => {
          if (prev.length === 0) return fetched
          const fetchedIds = new Set(fetched.map((t) => t.id))
          const pendingLocal = prev.filter((t) => !fetchedIds.has(t.id))
          return [...pendingLocal, ...fetched]
        })
      })
      .catch((err) => {
        setTasksError(err instanceof Error ? err.message : 'Unable to load study tasks.')
      })
      .finally(() => setTasksLoading(false))
    userApi
      .getSaved()
      .then((items) => {
        const savedMap: Record<string, number> = {}
        for (const item of items) {
          if (item.module === 'education') {
            savedMap[item.resource_id] = item.id
          }
        }
        setSavedGuides((prev) => ({ ...savedMap, ...prev }))
      })
      .catch(() => {})
  }, [authLoading, isAuthenticated])

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (authLoading) return
    if (taskTitle.trim().length < 2) {
      setTasksError('Please enter a study goal title (at least 2 characters).')
      return
    }
    setTasksError('')
    try {
      if (!isAuthenticated) {
        await continueAsGuest('Student Guest')
      }
      const created = await educationApi.createTask({
        title: taskTitle.trim(),
        subject: taskSubject,
        notes: taskNotes.trim(),
      })
      setTasks((prev) => [created, ...prev.filter((t) => t.id !== created.id)])
      setTaskTitle('')
      setTaskNotes('')
    } catch (err) {
      setTasksError(err instanceof Error ? err.message : 'Unable to add study task.')
    }
  }

  const handleToggleTask = async (task: StudyTask) => {
    setTasksError('')
    try {
      const updated = await educationApi.updateTask(task.id, { completed: !task.completed })
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)))
    } catch (err) {
      setTasksError(err instanceof Error ? err.message : 'Unable to update study task.')
    }
  }

  const handleDeleteTask = async (id: number) => {
    setTasksError('')
    try {
      await educationApi.deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setTasksError(err instanceof Error ? err.message : 'Unable to delete study task.')
    }
  }

  const handleToggleSaveResource = async (res: EducationResource) => {
    if (authLoading || savingGuideId === res.id) return
    setSavingGuideId(res.id)
    try {
      if (!isAuthenticated) {
        await continueAsGuest('Student Guest')
      }
      const existingSavedId = savedGuides[res.id]
      if (existingSavedId) {
        await userApi.deleteSaved(existingSavedId)
        setSavedGuides((prev) => {
          const next = { ...prev }
          delete next[res.id]
          return next
        })
        setNotice({
          variant: 'success',
          text: `Removed "${res.title}" from saved guides.`,
        })
      } else {
        const saved = await userApi.saveResource({
          module: 'education',
          resource_id: res.id,
          title: res.title,
          summary: res.summary,
        })
        setSavedGuides((prev) => ({ ...prev, [saved.resource_id]: saved.id }))
        setNotice({
          variant: 'success',
          text: `Bookmarked "${res.title}" in your Profile.`,
        })
      }
    } catch (err) {
      setNotice({
        variant: 'error',
        text: err instanceof Error ? err.message : 'Could not update saved guide.',
      })
    } finally {
      setSavingGuideId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
          <GraduationCap className="w-7 h-7 text-amber-600" aria-hidden="true" />
          Education &amp; Learning Hub
        </h1>
        <p className="text-muted mt-1">
          Practical guides, everyday life skills, study techniques, and a personal study planner.
        </p>
      </div>

      {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={subject === s ? 'primary' : 'outline'}
                  onClick={() => setSubject(s)}
                >
                  {s === 'all' ? 'All Subjects' : s}
                </Button>
              ))}
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topics..."
              aria-label="Search learning resources"
              className="px-3.5 py-2 rounded-xl border border-border bg-card text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {resources.map((res) => {
              const isSaved = Boolean(savedGuides[res.id])
              const isSavingThis = savingGuideId === res.id
              return (
                <Card key={res.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <Badge variant="warning">{res.subject}</Badge>
                      <span className="text-xs text-muted">
                        {res.level} • {res.duration}
                      </span>
                    </div>
                    <CardTitle className="text-base">{res.title}</CardTitle>
                    <CardDescription>{res.summary}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ul className="list-disc pl-4 text-xs text-muted space-y-1">
                      {res.key_takeaways.map((kt, idx) => (
                        <li key={idx}>{kt}</li>
                      ))}
                    </ul>
                    <Button
                      variant={isSaved ? 'primary' : 'outline'}
                      size="sm"
                      className="w-full"
                      disabled={isSavingThis || authLoading}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Unsave ${res.title}` : `Save ${res.title}`}
                      onClick={() => handleToggleSaveResource(res)}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" /> Saved (Unsave)
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" /> Save Guide
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Study Planner</CardTitle>
              <CardDescription>
                Add goals and track your completed learning tasks.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddTask} className="space-y-2.5">
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Study goal (e.g., Practice 50/30/20 budget)"
                  aria-label="Study task title"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={taskSubject}
                    onChange={(e) => setTaskSubject(e.target.value)}
                    aria-label="Study subject"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  >
                    {SUBJECTS.filter((s) => s !== 'all').map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" size="sm" disabled={authLoading}>
                    <Plus className="w-4 h-4" /> Add
                  </Button>
                </div>
                <input
                  type="text"
                  value={taskNotes}
                  onChange={(e) => setTaskNotes(e.target.value)}
                  placeholder="Optional notes or target time"
                  aria-label="Study task notes"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
                />
              </form>

              {isAuthenticated && isGuest && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                  Guest mode active: tasks belong to this temporary guest session. Sign in to save to your permanent account.
                </p>
              )}

              {tasksError && <Alert variant="error">{tasksError}</Alert>}

              {authLoading || tasksLoading ? (
                <p className="text-xs text-muted">Loading study tasks...</p>
              ) : tasks.length === 0 ? (
                <p className="text-xs text-muted">No study tasks yet. Add your first goal above.</p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {tasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-start justify-between gap-2 p-2.5 rounded-xl border border-border bg-background"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTask(task)}
                        className="flex items-start gap-2 text-left flex-1"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              task.completed ? 'line-through text-muted' : 'text-text-h'
                            }`}
                          >
                            {task.title}
                          </p>
                          <span className="text-[11px] text-muted">{task.subject}</span>
                          {task.notes && (
                            <p className="text-xs text-muted mt-0.5 break-words">{task.notes}</p>
                          )}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="text-muted hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Effective Study Strategies
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {tips.map((tip) => (
                <div key={tip.id} className="text-sm border-b border-border last:border-0 pb-2 last:pb-0">
                  <p className="font-semibold text-text-h">{tip.title}</p>
                  <p className="text-xs text-muted mt-0.5">{tip.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
