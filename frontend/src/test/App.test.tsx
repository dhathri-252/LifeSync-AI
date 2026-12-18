import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { AuthProvider } from '@/contexts/AuthContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'
import { AppRoutes } from '@/App'
import SafetyPage from '@/pages/Safety'
import CommunityPage from '@/pages/Community'
import LoginPage from '@/pages/Login'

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
})
