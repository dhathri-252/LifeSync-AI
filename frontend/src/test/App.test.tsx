import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { AuthProvider } from '@/contexts/AuthContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'
import { AppRoutes } from '@/App'
import SafetyPage from '@/pages/Safety'
import CommunityPage from '@/pages/Community'
import LoginPage from '@/pages/Login'
import EducationPage from '@/pages/Education'
import AIAssistantPage from '@/pages/AIAssistant'
import { AIAssistantPreview } from '@/components/AIAssistantPreview'

function renderWithProviders(ui: React.ReactNode, initialEntries = ['/dashboard']) {
  return render(
    <PreferencesProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthProvider>
    </PreferencesProvider>
  )
}

describe('LifeSync AI Frontend', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders the Dashboard with core service cards and navigation', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          community_updates: [],
          stats: {
            total_complaints: 3,
            resolved_complaints: 1,
            total_safety_scans: 2,
            high_risk_detected: 1,
          },
          safety_tips: ['Never share OTPs'],
          emergency_contacts: [
            {
              id: 'emg-1',
              category: 'General',
              name: 'Emergency Services',
              number: '911',
              alt_number: '112',
              availability: '24/7',
              description: 'Police / Fire / Medical',
            },
          ],
          user: { authenticated: false, full_name: 'Guest', is_guest: true },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    )

    renderWithProviders(<AppRoutes />, ['/dashboard'])

    expect(
      screen.getByText(/Your Everyday Life, Connected and Simplified\./i)
    ).toBeInTheDocument()
    expect(screen.getByText('Health Assistance')).toBeInTheDocument()
    expect(screen.getByText('Education Assistance')).toBeInTheDocument()
    expect(screen.getByText('Community Issues')).toBeInTheDocument()
    expect(screen.getByText('Safety & Scam Check')).toBeInTheDocument()
    expect(screen.getByText('Emergency Hub')).toBeInTheDocument()
    expect(screen.getByText('AI Everyday Assistant')).toBeInTheDocument()
  })

  it('runs explainable scam analysis and displays reasons and score', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/api/safety/tips')) {
        return new Response(JSON.stringify({ tips: ['Never share OTPs'] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/safety/analyze')) {
        return new Response(
          JSON.stringify({
            check_type: 'sms',
            risk_score: 88,
            risk_level: 'high',
            verdict: 'High Risk — Strong indicators of a scam or phishing attempt.',
            reasons: [
              {
                signal: 'Sensitive Credential or OTP Request',
                severity: 'high',
                explanation: 'Requests private verification details.',
              },
            ],
            recommendations: ['Do NOT click any links or share OTPs.'],
            highlighted_keywords: ['otp', 'urgent'],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(JSON.stringify([]), { status: 200 })
    })

    renderWithProviders(<SafetyPage />, ['/safety'])

    fireEvent.click(screen.getByRole('button', { name: /Load Sample Phishing SMS/i }))
    fireEvent.click(screen.getByRole('button', { name: /Analyze Risk/i }))

    await waitFor(() => {
      expect(screen.getByText('HIGH RISK')).toBeInTheDocument()
    })
    expect(
      screen.getByText(/Strong indicators of a scam or phishing attempt\./i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Sensitive Credential or OTP Request/i)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalled()
  })

  it('validates Community issue form before submitting', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    renderWithProviders(<CommunityPage />, ['/community'])

    fireEvent.click(screen.getByRole('button', { name: /Submit Issue Report/i }))

    await waitFor(() => {
      expect(
        screen.getByText(/Please fill out a clear title/i)
      ).toBeInTheDocument()
    })
  })

  it('supports Login validation and Guest access action', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: 'guest-token',
          token_type: 'bearer',
          user: {
            id: 1,
            email: 'guest@lifesync.local',
            full_name: 'Guest Explorer',
            is_active: true,
            is_guest: true,
            role: 'guest',
            created_at: new Date().toISOString(),
            profile: null,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    )

    renderWithProviders(<LoginPage />, ['/login'])

    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }))
    expect(screen.getByText(/Please enter your email and password/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Continue as Guest/i }))
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/guest'),
        expect.objectContaining({ method: 'POST' })
      )
    })
  })

  it('saves, persists across reload, and unsaves an Education guide with notifications', async () => {
    localStorage.setItem('lifesync_access_token', 'user-token')
    let savedList: Array<{
      id: number
      module: string
      resource_id: string
      title: string
      summary: string
      created_at: string
    }> = []

    const guides = [
      {
        id: 'edu-1',
        subject: 'Technology',
        title: 'Python Basics Guide',
        level: 'Beginner',
        duration: '20 mins',
        summary: 'Learn variables, loops, and functions.',
        key_takeaways: ['Variables store values', 'Loops repeat work'],
      },
    ]

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = (init?.method || 'GET').toUpperCase()

      if (url.includes('/api/auth/me')) {
        return new Response(
          JSON.stringify({
            id: 2,
            email: 'dhathri@example.com',
            full_name: 'Dhathri',
            is_active: true,
            is_guest: false,
            role: 'member',
            created_at: new Date().toISOString(),
            profile: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      if (url.includes('/api/education/resources')) {
        return new Response(JSON.stringify(guides), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/education/study-tips')) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/education/plan')) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.endsWith('/api/users/saved') && method === 'GET') {
        return new Response(JSON.stringify(savedList), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.endsWith('/api/users/saved') && method === 'POST') {
        const created = {
          id: 42,
          module: 'education',
          resource_id: 'edu-1',
          title: 'Python Basics Guide',
          summary: 'Learn variables, loops, and functions.',
          created_at: new Date().toISOString(),
        }
        savedList = [created]
        return new Response(JSON.stringify(created), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/users/saved/42') && method === 'DELETE') {
        savedList = []
        return new Response(null, { status: 204 })
      }
      return new Response(JSON.stringify([]), { status: 200 })
    })

    const firstMount = renderWithProviders(<EducationPage />, ['/education'])

    const saveBtn = await screen.findByRole('button', { name: /Save Python Basics Guide/i })
    fireEvent.click(saveBtn)

    await waitFor(() => {
      expect(screen.getByText(/Bookmarked "Python Basics Guide" in your Profile\./i)).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /Unsave Python Basics Guide/i })).toHaveTextContent(
      /Saved \(Unsave\)/i
    )

    // Simulate page refresh by unmounting and remounting with persisted token/backend state
    firstMount.unmount()
    renderWithProviders(<EducationPage />, ['/education'])

    const persistedBtn = await screen.findByRole('button', { name: /Unsave Python Basics Guide/i })
    expect(persistedBtn).toHaveTextContent(/Saved \(Unsave\)/i)

    fireEvent.click(persistedBtn)
    await waitFor(() => {
      expect(
        screen.getByText(/Removed "Python Basics Guide" from saved guides\./i)
      ).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /Save Python Basics Guide/i })).toHaveTextContent(
      /Save Guide/i
    )
  })

  it('preserves auth token on transient 503 during /api/auth/me and clears on 401', async () => {
    localStorage.setItem('lifesync_access_token', 'existing-jwt-token')
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Service starting' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    const view = renderWithProviders(<LoginPage />, ['/login'])
    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/me'),
        expect.any(Object)
      )
    })
    expect(localStorage.getItem('lifesync_access_token')).toBe('existing-jwt-token')
    view.unmount()

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    )
    renderWithProviders(<LoginPage />, ['/login'])
    await waitFor(() => {
      expect(localStorage.getItem('lifesync_access_token')).toBeNull()
    })
  })

  it('does not request /api/ai/history when unauthenticated on AIAssistantPage', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/api/ai/prompts')) {
        return new Response(JSON.stringify({ prompts: ['Test prompt'] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      return new Response(JSON.stringify({ detail: 'Unauthorized' }), { status: 401 })
    })

    renderWithProviders(<AIAssistantPage />, ['/ai'])
    expect(await screen.findByText('Test prompt')).toBeInTheDocument()
    const calledUrls = fetchMock.mock.calls.map((c) =>
      typeof c[0] === 'string' ? c[0] : c[0].toString()
    )
    expect(calledUrls.some((u) => u.includes('/api/ai/history'))).toBe(false)
  })

  it('loads and persists Study Planner tasks across refresh for an authenticated user', async () => {
    localStorage.setItem('lifesync_access_token', 'dhathri-token')
    const tasks = [
      {
        id: 1,
        title: 'Complete Python Basics',
        subject: 'Technology',
        completed: false,
        notes: 'Chapters 1-3',
        created_at: new Date().toISOString(),
      },
    ]

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = (init?.method || 'GET').toUpperCase()
      if (url.includes('/api/auth/me')) {
        return new Response(
          JSON.stringify({
            id: 5,
            email: 'dhathri@example.com',
            full_name: 'dhathri',
            is_active: true,
            is_guest: false,
            role: 'member',
            created_at: new Date().toISOString(),
            profile: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      if (url.includes('/api/education/plan') && method === 'GET') {
        return new Response(JSON.stringify(tasks), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/education/plan') && method === 'POST') {
        const body = JSON.parse(String(init?.body || '{}'))
        const created = {
          id: 2,
          title: body.title,
          subject: body.subject,
          completed: false,
          notes: body.notes || '',
          created_at: new Date().toISOString(),
        }
        tasks.unshift(created)
        return new Response(JSON.stringify(created), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })

    const firstRender = renderWithProviders(<EducationPage />, ['/education'])
    expect(await screen.findByText('Complete Python Basics')).toBeInTheDocument()
    expect(screen.getByText('Chapters 1-3')).toBeInTheDocument()

    // Short title shows validation message
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }))
    expect(
      await screen.findByText(/Please enter a study goal title \(at least 2 characters\)\./i)
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Study task title/i), {
      target: { value: 'Practice SQL Joins' },
    })
    fireEvent.change(screen.getByLabelText(/Study task notes/i), {
      target: { value: '30 mins practice' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }))

    expect(await screen.findByText('Practice SQL Joins')).toBeInTheDocument()
    expect(screen.getByText('30 mins practice')).toBeInTheDocument()

    firstRender.unmount()
    renderWithProviders(<EducationPage />, ['/education'])
    expect(await screen.findByText('Complete Python Basics')).toBeInTheDocument()
    expect(await screen.findByText('Practice SQL Joins')).toBeInTheDocument()
  })

  it('displays dynamic AI engine source labels on Dashboard preview and handles errors safely', async () => {
    let nextSource: string | undefined = 'external:gemini-3.5-flash-lite'
    let shouldFail = false

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/api/ai/chat')) {
        if (shouldFail) {
          return new Response(JSON.stringify({ detail: 'Server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(
          JSON.stringify({
            reply: 'Stay hydrated throughout the day.',
            intent: 'health',
            source: nextSource,
            confidence: 0.95,
            suggested_actions: [],
            disclaimer: '',
            session_id: 'dashboard-preview',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(JSON.stringify({}), { status: 200 })
    })

    renderWithProviders(<AIAssistantPreview />, ['/dashboard'])

    // Neutral label initially; no misleading hardcoded "Free Local Engine" or premature "Gemini AI"
    expect(screen.getByText('Auto AI Engine')).toBeInTheDocument()
    expect(screen.queryByText('Free Local Engine')).not.toBeInTheDocument()
    expect(screen.queryByText('Gemini AI')).not.toBeInTheDocument()

    const input = screen.getByLabelText(/Ask LifeSync AI a quick question/i)
    fireEvent.change(input, { target: { value: 'Hydration tip' } })
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }))
    expect(await screen.findByText('Gemini AI')).toBeInTheDocument()

    nextSource = 'local-lifesync-ai'
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }))
    expect(await screen.findByText('Local AI')).toBeInTheDocument()

    nextSource = 'external:gpt-4o-mini'
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }))
    expect(await screen.findByText('OpenAI')).toBeInTheDocument()

    nextSource = 'custom-unknown-engine'
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }))
    expect(await screen.findByText('AI Assistant')).toBeInTheDocument()
    expect(screen.queryByText('Gemini AI')).not.toBeInTheDocument()

    shouldFail = true
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }))
    expect(await screen.findByText('Unavailable')).toBeInTheDocument()
    expect(screen.getByText(/Server error/i)).toBeInTheDocument()
  })

  it('displays accurate AI source labels in Full AI Assistant header and messages', async () => {
    let nextSource = 'external:gemini-3.5-flash-lite'

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/api/ai/prompts')) {
        return new Response(JSON.stringify({ prompts: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/ai/chat')) {
        return new Response(
          JSON.stringify({
            reply: `Reply from ${nextSource}`,
            intent: 'general',
            source: nextSource,
            confidence: 0.95,
            suggested_actions: [],
            disclaimer: '',
            session_id: 'main-assistant',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(JSON.stringify([]), { status: 200 })
    })

    renderWithProviders(<AIAssistantPage />, ['/ai'])

    expect(screen.getByText('Smart AI Ready')).toBeInTheDocument()
    expect(screen.queryByText('Free Local Mode Ready')).not.toBeInTheDocument()

    const input = screen.getByLabelText(/Message AI Assistant/i)
    fireEvent.change(input, { target: { value: 'Hello Gemini' } })
    fireEvent.click(screen.getByRole('button', { name: /^Send$/i }))

    await waitFor(() => {
      expect(screen.getAllByText('Gemini AI').length).toBeGreaterThanOrEqual(2)
    })

    nextSource = 'local-lifesync-ai'
    fireEvent.change(input, { target: { value: 'Hello Local' } })
    fireEvent.click(screen.getByRole('button', { name: /^Send$/i }))
    await waitFor(() => {
      expect(screen.getAllByText('Local AI').length).toBeGreaterThanOrEqual(2)
    })

    nextSource = 'external:gpt-4o-mini'
    fireEvent.change(input, { target: { value: 'Hello OpenAI' } })
    fireEvent.click(screen.getByRole('button', { name: /^Send$/i }))
    await waitFor(() => {
      expect(screen.getAllByText('OpenAI').length).toBeGreaterThanOrEqual(2)
    })
  })

  it('renders Markdown safely with Python highlighting and blocks raw HTML/unsafe links in AI chat', async () => {
    const markdownReply = [
      '## Python Study Plan',
      '',
      'Follow **active recall** and *daily practice*:',
      '',
      '- Use `print()` to test outputs',
      '- Review safe [Docs](https://docs.python.org/3/)',
      '',
      '1. Write a function',
      '2. Run tests',
      '',
      '```python',
      '# Greet learner',
      'def greet(name):',
      '    return f"Hello {name}"',
      '```',
      '',
      '<script>window.__xss=true</script>',
      '<img src=x onerror="alert(1)" />',
      'Unsafe [Click me](javascript:alert(1))',
    ].join('\n')

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/api/ai/prompts')) {
        return new Response(JSON.stringify({ prompts: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/api/ai/chat')) {
        return new Response(
          JSON.stringify({
            reply: markdownReply,
            intent: 'education',
            source: 'external:gemini-3.5-flash-lite',
            confidence: 0.95,
            suggested_actions: [{ label: 'Open Education Hub', route: '/education' }],
            disclaimer: '',
            session_id: 'main-assistant',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(JSON.stringify([]), { status: 200 })
    })

    const { container } = renderWithProviders(<AIAssistantPage />, ['/ai'])
    const input = screen.getByLabelText(/Message AI Assistant/i)
    fireEvent.change(input, { target: { value: 'Teach me Python' } })
    fireEvent.click(screen.getByRole('button', { name: /^Send$/i }))

    const heading = await screen.findByRole('heading', { name: 'Python Study Plan' })
    expect(heading).toBeInTheDocument()
    expect(screen.getByText('active recall').tagName).toBe('STRONG')
    expect(screen.getByText('daily practice').tagName).toBe('EM')
    expect(screen.getByText('print()').tagName).toBe('CODE')

    // Lists rendered properly
    expect(container.querySelectorAll('ul li').length).toBe(2)
    expect(container.querySelectorAll('ol li').length).toBe(2)

    // Fenced Python code block rendered with syntax-highlighted spans
    const codeBlock = container.querySelector('pre code.language-python')
    expect(codeBlock).not.toBeNull()
    expect(codeBlock?.textContent).toContain('def greet(name):')
    expect(codeBlock?.querySelectorAll('span').length).toBeGreaterThanOrEqual(3)

    // Safe link rendered; unsafe javascript: link blocked; raw HTML escaped
    const safeLink = screen.getByRole('link', { name: 'Docs' })
    expect(safeLink).toHaveAttribute('href', 'https://docs.python.org/3/')
    expect(safeLink).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(screen.queryByRole('link', { name: 'Click me' })).not.toBeInTheDocument()
    expect(screen.getByText(/Click me/)).toBeInTheDocument()
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText(/<script>window\.__xss=true<\/script>/)).toBeInTheDocument()

    // Gemini badge and suggested action preserved
    expect(screen.getAllByText('Gemini AI').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByRole('button', { name: /Open Education Hub/i })).toBeInTheDocument()
  })
})
