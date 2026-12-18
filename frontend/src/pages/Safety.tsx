import React, { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Link2, Mail, MessageSquare, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { safetyApi } from '@/services/api'
import type { ScamAnalyzeResponse, ScamCheckType, ScamHistoryItem } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

const SAMPLES: Record<ScamCheckType, { label: string; content: string; sender?: string }> = {
  sms: {
    label: 'Load Sample Phishing SMS',
    content:
      'URGENT: Your PayPal account is suspended! Verify now with your OTP at http://paypal-verify-alert.xyz/login within 2 hours.',
  },
  email: {
    label: 'Load Sample Phishing Email',
    sender: 'security-team-notice@gmail.com',
    content:
      'Final warning: Unauthorized login detected on your Amazon account. Confirm your identity and bank account details immediately at https://bit.ly/3fake-check',
  },
  link: {
    label: 'Load Sample Suspicious Link',
    content: 'http://192.168.1.50/apple-account-verify.xyz',
  },
}

export default function SafetyPage() {
  const { isAuthenticated } = useAuth()
  const [checkType, setCheckType] = useState<ScamCheckType>('sms')
  const [sender, setSender] = useState('')
  const [content, setContent] = useState('')
  const [result, setResult] = useState<ScamAnalyzeResponse | null>(null)
  const [history, setHistory] = useState<ScamHistoryItem[]>([])
  const [tips, setTips] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    safetyApi.getTips().then((res) => setTips(res.tips)).catch(() => setTips([]))
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setHistory([])
      return
    }
    safetyApi.getHistory().then(setHistory).catch(() => setHistory([]))
  }, [isAuthenticated, result])

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()
    if (content.trim().length < 3) {
      setError('Please paste an SMS, email, or link to scan.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await safetyApi.analyze({
        check_type: checkType,
        content: content.trim(),
        sender: sender.trim(),
      })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze content.')
    } finally {
      setLoading(false)
    }
  }

  const applySample = (type: ScamCheckType) => {
    setCheckType(type)
    setContent(SAMPLES[type].content)
    setSender(SAMPLES[type].sender || '')
    setResult(null)
    setError('')
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
          <ShieldCheck className="w-7 h-7 text-emerald-600" aria-hidden="true" />
          Safety &amp; Explainable Scam Detection
        </h1>
        <p className="text-muted mt-1">
          Inspect suspicious texts, emails, or URLs with clear risk scoring and human-readable explanations.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Scam &amp; Phishing Analyzer</CardTitle>
            <CardDescription>
              Select message type, paste suspicious text or URL, and inspect why it was flagged.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'sms', label: 'SMS Checker', icon: MessageSquare },
                  { id: 'email', label: 'Email Checker', icon: Mail },
                  { id: 'link', label: 'Link Checker', icon: Link2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <Button
                  key={id}
                  size="sm"
                  variant={checkType === id ? 'primary' : 'outline'}
                  onClick={() => setCheckType(id)}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Button>
              ))}
            </div>

            <form onSubmit={handleAnalyze} className="space-y-3">
              {checkType === 'email' && (
                <div>
                  <label htmlFor="scam-sender" className="block text-sm font-medium mb-1">
                    Sender Address (optional)
                  </label>
                  <input
                    id="scam-sender"
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="e.g., support@unknown-domain.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm"
                  />
                </div>
              )}

              <div>
                <label htmlFor="scam-content" className="block text-sm font-medium mb-1">
                  {checkType === 'link' ? 'URL to inspect' : 'Suspicious message text'}
                </label>
                <textarea
                  id="scam-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    checkType === 'link'
                      ? 'Paste the full URL (https://...)'
                      : 'Paste the full SMS or email text here...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm"
                />
              </div>

              {error && <Alert variant="error">{error}</Alert>}

              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Analyzing...' : 'Analyze Risk'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applySample(checkType)}
                >
                  {SAMPLES[checkType].label}
                </Button>
              </div>
            </form>

            {result && (
              <div className="rounded-2xl border border-border bg-background p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {result.risk_level === 'high' ? (
                      <ShieldAlert className="w-6 h-6 text-rose-600" />
                    ) : result.risk_level === 'medium' ? (
                      <AlertTriangle className="w-6 h-6 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    )}
                    <div>
                      <p className="font-bold text-text-h">{result.verdict}</p>
                      <p className="text-xs text-muted">
                        Risk Score: <strong>{result.risk_score}/100</strong>
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      result.risk_level === 'high'
                        ? 'danger'
                        : result.risk_level === 'medium'
                          ? 'warning'
                          : 'success'
                    }
                  >
                    {result.risk_level.toUpperCase()} RISK
                  </Badge>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      result.risk_level === 'high'
                        ? 'bg-rose-600'
                        : result.risk_level === 'medium'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(5, result.risk_score)}%` }}
                  />
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase text-muted mb-2">
                    Why It Scored {result.risk_score}/100
                  </h4>
                  <ul className="space-y-2">
                    {result.reasons.map((reason, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-xl border border-border bg-card text-sm space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-text-h">{reason.signal}</span>
                          <Badge
                            variant={
                              reason.severity === 'high'
                                ? 'danger'
                                : reason.severity === 'medium'
                                  ? 'warning'
                                  : 'default'
                            }
                          >
                            {reason.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted">{reason.explanation}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase text-muted mb-1">
                    Recommended Actions
                  </h4>
                  <ul className="list-disc pl-4 text-sm space-y-1">
                    {result.recommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Safety Best Practices</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-4 space-y-2 text-sm text-muted">
                {tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Safety Scans</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {history.map((item) => (
                    <li
                      key={item.id}
                      className="p-2.5 rounded-xl border border-border bg-background text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="uppercase font-bold text-primary">{item.check_type}</span>
                        <Badge
                          variant={
                            item.risk_level === 'high'
                              ? 'danger'
                              : item.risk_level === 'medium'
                                ? 'warning'
                                : 'success'
                          }
                        >
                          {item.risk_score}/100
                        </Badge>
                      </div>
                      <p className="text-muted truncate">{item.input_preview}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
