import type { BadgeProps } from '@/components/ui/Badge'

export interface AISourceMeta {
  label: string
  variant: NonNullable<BadgeProps['variant']>
}

/**
 * Map a backend AI `source` identifier into a safe, user-friendly badge label.
 * Never claims Gemini unless the source string explicitly confirms Gemini.
 */
export function formatAISource(source?: string | null): AISourceMeta {
  const normalized = (source || '').trim().toLowerCase()
  if (!normalized) {
    return { label: 'AI Assistant', variant: 'default' }
  }
  if (normalized.includes('gemini')) {
    return { label: 'Gemini AI', variant: 'primary' }
  }
  if (normalized === 'local-lifesync-ai' || normalized.includes('local')) {
    return { label: 'Local AI', variant: 'success' }
  }
  if (
    normalized.includes('openai') ||
    normalized.startsWith('external:gpt-') ||
    normalized.startsWith('external:o1') ||
    normalized.startsWith('external:o3') ||
    normalized.startsWith('external:o4')
  ) {
    return { label: 'OpenAI', variant: 'info' }
  }
  return { label: 'AI Assistant', variant: 'default' }
}
