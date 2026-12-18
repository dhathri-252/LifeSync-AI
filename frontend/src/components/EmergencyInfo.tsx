import { Link } from 'react-router-dom'
import { PhoneCall } from 'lucide-react'
import type { EmergencyContact } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

export function EmergencyInfo({ contacts = [] }: { contacts?: EmergencyContact[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <PhoneCall className="w-4 h-4 text-rose-600" aria-hidden="true" />
          Emergency Contacts
        </CardTitle>
        <Link to="/emergency" className="text-xs font-semibold text-primary hover:underline">
          Full guide
        </Link>
      </CardHeader>
      <CardContent>
        {contacts.length === 0 ? (
          <p className="text-muted text-sm">
            Dial <strong>911</strong> (or <strong>112</strong>) for immediate emergencies.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {contacts.slice(0, 3).map((contact) => (
              <li key={contact.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-text-h font-medium truncate">{contact.name}</span>
                <a
                  href={`tel:${contact.number}`}
                  className="shrink-0 font-bold text-rose-600 hover:underline"
                >
                  {contact.number}
                </a>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
