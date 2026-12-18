import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Send, ArrowRight } from 'lucide-react'
import { aiApi } from '@/services/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

export function AIAssistantPreview() {
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleQuickAsk = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await aiApi.chat(question.trim(), 'dashboard-preview')
      setReply(res.reply)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI assistant.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-r from-card to-indigo-50/40 dark:to-indigo-950/20">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" aria-hidden="true" />
            <CardTitle>Everyday AI Assistant</CardTitle>
            <Badge variant="success">Free Local Engine</Badge>
          </div>
          <CardDescription>
            Ask a quick everyday question or open the full assistant workspace.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/ai')}>
          Open Full Chat <ArrowRight className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleQuickAsk} className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="quick-ai-input" className="sr-only">
            Ask LifeSync AI a quick question
          </label>
          <input
            id="quick-ai-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., How do I spot a phishing text? or First aid for minor burns..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button type="submit" disabled={loading || !question.trim()}>
            <Send className="w-4 h-4" aria-hidden="true" />
            {loading ? 'Thinking...' : 'Ask'}
          </Button>
        </form>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        {reply && (
          <div className="rounded-xl border border-border bg-background p-4 text-sm whitespace-pre-line">
            {reply}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
