import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Bot, Send, Sparkles, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { aiApi } from '@/services/api'
import { formatAISource } from '@/utils/aiSource'
import { MarkdownContent } from '@/components/MarkdownContent'
import type { SuggestedAction } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

interface ChatBubble {
  id: string
  role: 'user' | 'assistant'
  content: string
  intent?: string
  source?: string
  suggested_actions?: SuggestedAction[]
  disclaimer?: string
}

const SESSION_ID = 'main-assistant'

export default function AIAssistantPage() {
  const { isAuthenticated } = useAuth()
  const [messages, setMessages] = useState<ChatBubble[]>([])
  const [prompts, setPrompts] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    aiApi.getPrompts().then((res) => setPrompts(res.prompts)).catch(() => setPrompts([]))
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    aiApi
      .getHistory(SESSION_ID)
      .then((hist) => {
        if (hist.length > 0) {
          setMessages(
            hist.map((item) => ({
              id: String(item.id),
              role: item.role,
              content: item.content,
              intent: item.intent,
              source: item.source,
              suggested_actions: item.suggested_actions,
            }))
          )
        }
      })
      .catch(() => {})
  }, [isAuthenticated])

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim()
    if (!clean || loading) return
    setError('')
    const userBubble: ChatBubble = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: clean,
    }
    setMessages((prev) => [...prev, userBubble])
    setInput('')
    setLoading(true)

    try {
      const res = await aiApi.chat(clean, SESSION_ID)
      const assistantBubble: ChatBubble = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        intent: res.intent,
        source: res.source,
        suggested_actions: res.suggested_actions,
        disclaimer: res.disclaimer,
      }
      setMessages((prev) => [...prev, assistantBubble])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void sendMessage(input)
  }

  const handleClear = async () => {
    if (isAuthenticated) {
      try {
        await aiApi.clearHistory(SESSION_ID)
      } catch {
        // ignore error
      }
    }
    setError('')
    setMessages([])
  }

  const latestAssistantSource = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant' && m.source !== undefined)?.source

  const renderHeaderBadge = () => {
    if (loading) {
      return (
        <Badge variant="default">
          <Sparkles className="w-3 h-3" /> Thinking...
        </Badge>
      )
    }
    if (error) {
      return <Badge variant="danger">Request Failed</Badge>
    }
    if (latestAssistantSource !== undefined) {
      const meta = formatAISource(latestAssistantSource)
      return (
        <Badge variant={meta.variant}>
          <Sparkles className="w-3 h-3" /> {meta.label}
        </Badge>
      )
    }
    return (
      <Badge variant="default">
        <Sparkles className="w-3 h-3" /> Smart AI Ready
      </Badge>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
            <Bot className="w-7 h-7 text-primary" aria-hidden="true" />
            AI Everyday Assistant
          </h1>
          <p className="text-muted mt-1">
            Ask everyday life questions with automatic AI engine routing and local fallback.
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClear}>
            <Trash2 className="w-4 h-4" /> Clear Chat
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="text-base">Conversation</CardTitle>
              <CardDescription>
                Ask about health habits, study plans, scam warnings, civic issues, or first aid.
              </CardDescription>
            </div>
            {renderHeaderBadge()}
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          {messages.length === 0 ? (
            <div className="py-6 space-y-4">
              <p className="text-sm text-muted">
                Start a conversation below or pick one of these everyday prompts:
              </p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="text-left text-xs px-3 py-2 rounded-xl border border-border bg-background hover:border-primary hover:text-primary transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] min-w-0 rounded-2xl p-4 text-sm space-y-2 ${
                      msg.role === 'user'
                        ? 'bg-primary text-white'
                        : 'bg-background border border-border text-text'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <MarkdownContent content={msg.content} />
                    ) : (
                      <p className="whitespace-pre-line break-words">{msg.content}</p>
                    )}
                    {msg.disclaimer && (
                      <p className="text-[11px] opacity-80 border-t border-border pt-1.5">
                        {msg.disclaimer}
                      </p>
                    )}
                    {msg.role === 'assistant' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {msg.source && (() => {
                          const meta = formatAISource(msg.source)
                          return (
                            <Badge variant={meta.variant} className="text-[10px]">
                              {meta.label}
                            </Badge>
                          )
                        })()}
                        {msg.suggested_actions?.map((act) => (
                          <Button
                            key={act.route + act.label}
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(act.route)}
                            className="text-xs py-1 px-2.5 h-auto"
                          >
                            {act.label} <ArrowRight className="w-3 h-3" />
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <form onSubmit={handleSubmit} className="flex gap-2 pt-2 border-t border-border">
            <label htmlFor="assistant-chat-input" className="sr-only">
              Message AI Assistant
            </label>
            <input
              id="assistant-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about daily life..."
              className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              <Send className="w-4 h-4" />
              {loading ? 'Sending...' : 'Send'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
