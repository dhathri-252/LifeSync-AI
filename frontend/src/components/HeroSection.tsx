import { useNavigate } from 'react-router-dom'
import { MessageSquareText, ShieldAlert, Sparkles, UserCheck } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

export function HeroSection() {
  const { user, isAuthenticated, isGuest, continueAsGuest } = useAuth()
  const navigate = useNavigate()

  const handleGuestAccess = async () => {
    try {
      await continueAsGuest('Guest Explorer')
    } catch {
      // Guest routes remain usable even offline/unauthenticated
    }
    navigate('/ai')
  }

  return (
    <section className="rounded-3xl border border-border bg-gradient-to-br from-indigo-600/10 via-card to-purple-500/10 p-6 sm:p-10 shadow-sm">
      <div className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Free Everyday AI Platform
          </Badge>
          {isAuthenticated && user && (
            <Badge variant={isGuest ? 'warning' : 'success'}>
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {isGuest ? `Guest: ${user.full_name}` : `Signed in as ${user.full_name}`}
            </Badge>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-h">
          Your Everyday Life, Connected and Simplified.
        </h1>

        <p className="text-base sm:text-lg text-muted max-w-2xl">
          Access trusted health guidance, practical learning plans, neighborhood issue tracking,
          explainable scam detection, emergency preparedness, and a free local AI assistant — all in
          one private workspace.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button size="lg" onClick={() => navigate('/ai')}>
            <MessageSquareText className="w-4 h-4" aria-hidden="true" />
            Ask AI Assistant
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate('/safety')}>
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            Scan Suspicious Message
          </Button>
          {!isAuthenticated && (
            <Button variant="ghost" size="lg" onClick={handleGuestAccess}>
              Continue as Guest
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
