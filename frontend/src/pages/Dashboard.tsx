import { useEffect, useState } from 'react'
import {
  GraduationCap,
  HeartPulse,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { dashboardApi } from '@/services/api'
import type { DashboardSummary } from '@/types'
import { SearchBar } from '@/components/SearchBar'
import { HeroSection } from '@/components/HeroSection'
import { ServiceCard } from '@/components/ServiceCard'
import { RecentlyUsed } from '@/components/RecentlyUsed'
import { CommunityUpdates } from '@/components/CommunityUpdates'
import { SafetyInfo } from '@/components/SafetyInfo'
import { EmergencyInfo } from '@/components/EmergencyInfo'
import { AIAssistantPreview } from '@/components/AIAssistantPreview'

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)

  useEffect(() => {
    dashboardApi
      .getSummary()
      .then(setSummary)
      .catch(() => setSummary(null))
  }, [])

  return (
    <div className="space-y-8">
      <SearchBar />
      <HeroSection />

      <section aria-label="Core life services">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-h">Everyday Modules</h2>
          {summary && (
            <p className="text-xs text-muted">
              {summary.stats.resolved_complaints} of {summary.stats.total_complaints} civic issues
              resolved
            </p>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <ServiceCard
            title="Health Assistance"
            description="Non-diagnostic symptom guidance, daily wellness check-ins, and clinic directory."
            href="/health"
            icon={HeartPulse}
            accentClass="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
            ctaLabel="Open Health Hub"
          />
          <ServiceCard
            title="Education Assistance"
            description="Curated subject guides, evidence-based study strategies, and personal study planner."
            href="/education"
            icon={GraduationCap}
            accentClass="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            ctaLabel="Start Learning"
          />
          <ServiceCard
            title="Community Issues"
            description="Report neighborhood civic problems, receive tracking codes, and follow live updates."
            href="/community"
            icon={Users}
            accentClass="bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
            ctaLabel="Report or Track"
          />
          <ServiceCard
            title="Safety & Scam Check"
            description="Explainable SMS, email, and URL analyzer that highlights exact phishing red flags."
            href="/safety"
            icon={ShieldCheck}
            accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            ctaLabel="Analyze Message"
          />
          <ServiceCard
            title="Emergency Hub"
            description="One-tap helpline numbers, critical first-aid steps, and 72-hour preparedness guides."
            href="/emergency"
            icon={PhoneCall}
            accentClass="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
            ctaLabel="View Emergency Info"
          />
          <ServiceCard
            title="AI Everyday Assistant"
            description="Free local AI assistant for daily questions, planning, and quick module actions."
            href="/ai"
            icon={MessageCircle}
            accentClass="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
            ctaLabel="Open Assistant"
          />
        </div>
      </section>

      <section aria-label="Live status widgets" className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        <RecentlyUsed />
        <CommunityUpdates updates={summary?.community_updates} />
        <SafetyInfo tips={summary?.safety_tips} />
        <EmergencyInfo contacts={summary?.emergency_contacts} />
      </section>

      <AIAssistantPreview />
    </div>
  )
}
