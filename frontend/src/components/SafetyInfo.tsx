import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

export function SafetyInfo({ tips = [] }: { tips?: string[] }) {
  const displayTips =
    tips.length > 0
      ? tips
      : [
          'Never share OTPs or PINs over text or phone.',
          'Check the root domain before signing in from any link.',
        ]

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          Safety Tips
        </CardTitle>
        <Link to="/safety" className="text-xs font-semibold text-primary hover:underline">
          Scan now
        </Link>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 text-xs text-muted list-disc pl-4">
          {displayTips.slice(0, 3).map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
