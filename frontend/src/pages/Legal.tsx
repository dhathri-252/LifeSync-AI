import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FileText, HeartHandshake, ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

function LegalPage({
  title,
  icon,
  children,
}: {
  title: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            {icon}
            <CardTitle className="text-2xl">{title}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 text-sm leading-7 text-text">{children}</CardContent>
      </Card>
    </div>
  )
}

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" icon={<ShieldCheck className="w-6 h-6 text-primary" />}>
      <p>
        LifeSync AI stores account information, profile preferences, saved resources, study tasks,
        wellness check-ins, safety scan history, and AI chat history when you choose to save them.
        Private account data is associated with your account and is not shown to other users.
      </p>
      <p>
        Community reports are public by design. Do not include sensitive personal details in a report.
        The tracking code, title, description, category, location, status, and timeline may be visible
        to everyone.
      </p>
      <p>
        Authentication uses a signed access token stored in your browser or Android app. The backend
        uses PostgreSQL for production data and bcrypt for password hashing. LifeSync AI does not sell
        personal data.
      </p>
      <p>
        You can disable saved AI and scam-history through profile privacy settings. You can delete
        saved resources and clear AI history from the application.
      </p>
      <p>
        For privacy questions or deletion requests, open a support issue on the
        {' '}
        <a
          href="https://github.com/dhathri-252/LifeSync-AI/issues"
          className="text-primary hover:underline"
        >
          LifeSync AI GitHub repository
        </a>
        .
      </p>
    </LegalPage>
  )
}

export function TermsPage() {
  return (
    <LegalPage title="Terms of Service" icon={<FileText className="w-6 h-6 text-primary" />}>
      <p>
        LifeSync AI is a free everyday assistance platform for general education, planning, community
        reporting, safety awareness, and emergency preparedness.
      </p>
      <p>
        Health, first-aid, and AI guidance are informational only. They are not a diagnosis,
        prescription, professional medical advice, or substitute for a licensed clinician. In a
        life-threatening emergency, contact local emergency services immediately.
      </p>
      <p>
        Do not use the community module to publish someone else's private information, threats,
        unlawful content, or false reports. Scam detection is a heuristic aid and not a guarantee that
        a message is safe or fraudulent.
      </p>
      <p>
        You are responsible for the accuracy of account and report information and for keeping your
        account credentials secure. LifeSync AI may change or suspend features to protect the service,
        users, or public safety.
      </p>
    </LegalPage>
  )
}

export function SupportPage() {
  return (
    <LegalPage title="Support" icon={<HeartHandshake className="w-6 h-6 text-primary" />}>
      <p>
        For account, privacy, bug, or accessibility requests, open a
        {' '}
        <a
          href="https://github.com/dhathri-252/LifeSync-AI/issues"
          className="text-primary hover:underline"
        >
          GitHub issue
        </a>
        .
      </p>
      <p>
        Never post passwords, database URLs, API keys, JWT tokens, or other secrets in a support
        request. Include the page URL, device/browser type, and steps to reproduce the problem.
      </p>
      <p>
        For immediate danger or a medical emergency, call your local emergency number. LifeSync AI
        support is not monitored for emergency response.
      </p>
      <p>
        <Link to="/profile" className="text-primary hover:underline">
          Manage profile, accessibility, and privacy settings
        </Link>
        .
      </p>
    </LegalPage>
  )
}
