import { User as UserIcon } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export function User() {
  const { user } = useAuth()
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
      <UserIcon className="w-4 h-4" aria-hidden="true" />
      {user ? user.full_name : 'Guest'}
    </span>
  )
}
