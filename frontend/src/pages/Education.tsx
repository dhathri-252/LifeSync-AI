import React, { useEffect, useState } from 'react'
import { Bookmark, CheckCircle2, Circle, GraduationCap, Lightbulb, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { educationApi, userApi } from '@/services/api'
import type { EducationResource, StudyTask, StudyTip } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

const SUBJECTS = ['all', 'Technology', 'Life Skills', 'Digital Safety', 'Mathematics', 'Communication']

export default function EducationPage() {
  const { isAuthenticated, continueAsGuest } = useAuth()
  const [subject, setSubject] = useState('all')
  const [search, setSearch] = useState('')
  const [resources, setResources] = useState<EducationResource[]>([])
  const [tips, setTips] = useState<StudyTip[]>([])
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [taskTitle, setTaskTitle] = useState('')
  const [taskSubject, setTaskSubject] = useState('Technology')
  const [taskNotes, setTaskNotes] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    educationApi.getResources(subject, search).then(setResources).catch(() => setResources([]))
  }, [subject, search])

  useEffect(() => {
    educationApi.getStudyTips().then(setTips).catch(() => setTips([]))
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setTasks([])
      return
    }
    educationApi.getPlan().then(setTasks).catch(() => setTasks([]))
  }, [isAuthenticated])

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (taskTitle.trim().length < 2) return
    try {
      if (!isAuthenticated) {
        await continueAsGuest('Student Guest')
      }
      const created = await educationApi.createTask({
        title: taskTitle.trim(),
        subject: taskSubject,
        notes: taskNotes.trim(),
      })
      setTasks((prev) => [created, ...prev])
      setTaskTitle('')
      setTaskNotes('')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to add study task.')
    }
  }

  const handleToggleTask = async (task: StudyTask) => {
    try {
      const updated = await educationApi.updateTask(task.id, { completed: !task.completed })
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)))
    } catch {
      // ignore error
    }
  }

  const handleDeleteTask = async (id: number) => {
    try {
      await educationApi.deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch {
      // ignore error
    }
  }

  const handleSaveResource = async (res: EducationResource) => {
    try {
      if (!isAuthenticated) {
        await continueAsGuest('Student Guest')
      }
      await userApi.saveResource({
        module: 'education',
        resource_id: res.id,
        title: res.title,
        summary: res.summary,
      })
      setNotice(`Bookmarked "${res.title}" in your Profile.`)
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not bookmark resource.')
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

      {notice && <Alert variant="success">{notice}</Alert>}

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
            {resources.map((res) => (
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
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleSaveResource(res)}
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Save Guide
                  </Button>
                </CardContent>
              </Card>
            ))}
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
                    className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm"
                  >
                    {SUBJECTS.filter((s) => s !== 'all').map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" size="sm">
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

              {tasks.length === 0 ? (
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
