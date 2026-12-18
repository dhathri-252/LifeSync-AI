import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

interface CommunityUpdateItem {
  id: number
  tracking_code: string
  title: string
  category: string
  status: string
  location: string
  upvotes: number
}

const STATUS_BADGE: Record<string, 'warning' | 'info' | 'primary' | 'success'> = {
  open: 'warning',
  in_review: 'info',
  in_progress: 'primary',
  resolved: 'success',
}

export function CommunityUpdates({ updates = [] }: { updates?: CommunityUpdateItem[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="w-4 h-4 text-primary" aria-hidden="true" />
          Community Updates
        </CardTitle>
        <Link to="/community" className="text-xs font-semibold text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {updates.length === 0 ? (
          <p className="text-muted text-sm">No recent updates available.</p>
        ) : (
          <ul className="space-y-3">
            {updates.slice(0, 3).map((item) => (
              <li key={item.id} className="text-sm border-b border-border last:border-0 pb-2 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-muted">{item.tracking_code}</span>
                  <Badge variant={STATUS_BADGE[item.status] || 'default'}>
                    {item.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="font-medium text-text-h truncate mt-0.5">{item.title}</p>
                <p className="text-xs text-muted truncate">{item.location}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
