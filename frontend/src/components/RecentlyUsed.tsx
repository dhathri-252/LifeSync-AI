import { Link } from 'react-router-dom'
import { Clock, ArrowUpRight } from 'lucide-react'
import { usePreferences } from '@/contexts/PreferencesContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

export function RecentlyUsed() {
  const { recentItems } = usePreferences()

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
          Recently Used
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentItems.length === 0 ? (
          <p className="text-muted text-sm">
            Modules you visit will appear here for one-click access.
          </p>
        ) : (
          <ul className="space-y-2">
            {recentItems.map((item) => (
              <li key={item.route}>
                <Link
                  to={item.route}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-background text-sm font-medium text-text-h transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
