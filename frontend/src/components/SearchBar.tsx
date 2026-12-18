import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Search, X } from 'lucide-react'
import { dashboardApi } from '@/services/api'
import type { SearchResultItem } from '@/types'

export function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [searching, setSearching] = useState(false)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setOpen(false)
      return
    }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await dashboardApi.search(trimmed)
        setResults(res.results)
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 220)
    return () => clearTimeout(timer)
  }, [query])

  const handleSelect = (route: string) => {
    setOpen(false)
    navigate(route)
  }

  return (
    <div className="relative max-w-3xl mx-auto">
      <label htmlFor="global-search" className="sr-only">
        Search services, resources, and community reports
      </label>
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"
          aria-hidden="true"
        />
        <input
          id="global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setOpen(true)
          }}
          placeholder="Search health guides, study topics, civic issues, scam checks, or emergency numbers..."
          className="w-full px-4 py-3.5 pl-12 pr-10 bg-card border border-border rounded-2xl text-base text-text placeholder-muted shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setResults([])
              setOpen(false)
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-text-h"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="region"
          aria-label="Search results"
          className="absolute left-0 right-0 mt-2 rounded-2xl border border-border bg-card shadow-lg z-30 max-h-80 overflow-y-auto p-2"
        >
          {searching ? (
            <p className="p-3 text-sm text-muted">Searching LifeSync AI...</p>
          ) : results.length === 0 ? (
            <p className="p-3 text-sm text-muted">
              No direct matches for &ldquo;{query}&rdquo;. Try asking the{' '}
              <button
                type="button"
                onClick={() => handleSelect('/ai')}
                className="text-primary font-semibold hover:underline"
              >
                AI Assistant
              </button>
              .
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {results.map((item, idx) => (
                <li key={`${item.module}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.route)}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-background flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                        {item.module}
                      </span>
                      <p className="text-sm font-semibold text-text-h truncate">{item.title}</p>
                      <p className="text-xs text-muted truncate">{item.subtitle}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
