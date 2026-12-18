import { useEffect, useState } from 'react'
import { Check, Copy, HeartHandshake, PhoneCall, ShieldAlert } from 'lucide-react'
import { emergencyApi } from '@/services/api'
import type { DisasterChecklist, EmergencyContact, FirstAidGuide } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'

export default function EmergencyPage() {
  const [contacts, setContacts] = useState<EmergencyContact[]>([])
  const [firstAid, setFirstAid] = useState<FirstAidGuide[]>([])
  const [guides, setGuides] = useState<DisasterChecklist[]>([])
  const [category, setCategory] = useState('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})

  useEffect(() => {
    emergencyApi.getContacts(category).then(setContacts).catch(() => setContacts([]))
  }, [category])

  useEffect(() => {
    emergencyApi.getFirstAid().then(setFirstAid).catch(() => setFirstAid([]))
    emergencyApi.getGuides().then(setGuides).catch(() => setGuides([]))
  }, [])

  const handleCopy = async (id: string, number: string) => {
    try {
      await navigator.clipboard.writeText(number)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      // ignore clipboard errors in unsupported environments
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-h flex items-center gap-2.5">
          <PhoneCall className="w-7 h-7 text-rose-600" aria-hidden="true" />
          Emergency Hub &amp; First-Aid Guidance
        </h1>
        <p className="text-muted mt-1">
          Fast access to verified emergency numbers, first-response steps, and preparedness checklists.
        </p>
      </div>

      <Alert variant="error" title="Immediate Life-Threatening Emergency?">
        Call{' '}
        <a href="tel:911" className="underline font-bold">
          911
        </a>{' '}
        (or{' '}
        <a href="tel:112" className="underline font-bold">
          112
        </a>{' '}
        internationally) immediately for medical, fire, or police emergencies.
      </Alert>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-text-h">Emergency &amp; Support Helplines</h2>
          <div className="flex flex-wrap gap-2">
            {['all', 'General Emergency', 'Medical', 'Mental Health', 'Civic & Utilities', 'Fraud & Cyber'].map(
              (cat) => (
                <Button
                  key={cat}
                  size="sm"
                  variant={category === cat ? 'primary' : 'outline'}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'all' ? 'All' : cat}
                </Button>
              )
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((contact) => (
            <Card key={contact.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <Badge variant="danger">{contact.category}</Badge>
                  <span className="text-[11px] text-muted">{contact.availability}</span>
                </div>
                <CardTitle className="text-base">{contact.name}</CardTitle>
                <CardDescription>{contact.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-border">
                  <div>
                    <a
                      href={`tel:${contact.number}`}
                      className="text-xl font-extrabold text-rose-600 hover:underline"
                    >
                      {contact.number}
                    </a>
                    {contact.alt_number && (
                      <p className="text-xs text-muted">{contact.alt_number}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(contact.id, contact.number)}
                    aria-label={`Copy ${contact.name} number`}
                  >
                    {copiedId === contact.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-text-h flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-rose-600" />
          Step-by-Step First Response &amp; First Aid
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          {firstAid.map((guide) => (
            <Card key={guide.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">{guide.title}</CardTitle>
                <Badge variant={guide.urgency === 'Critical' ? 'danger' : 'warning'}>
                  {guide.urgency}
                </Badge>
              </CardHeader>
              <CardContent>
                <ol className="list-decimal pl-5 space-y-2 text-sm">
                  {guide.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-text-h flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" />
          Preparedness Checklists
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          {guides.map((guide) => (
            <Card key={guide.id}>
              <CardHeader>
                <CardTitle className="text-base">{guide.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {guide.items.map((item, idx) => {
                    const key = `${guide.id}-${idx}`
                    const checked = Boolean(checkedItems[key])
                    return (
                      <li key={key}>
                        <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="mt-1 rounded border-border text-primary"
                          />
                          <span className={checked ? 'line-through text-muted' : ''}>{item}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
