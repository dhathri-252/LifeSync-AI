import React from 'react'

const PYTHON_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
])

const PYTHON_BUILTINS = new Set([
  'bool',
  'dict',
  'enumerate',
  'float',
  'input',
  'int',
  'len',
  'list',
  'max',
  'min',
  'open',
  'print',
  'range',
  'set',
  'sorted',
  'str',
  'sum',
  'tuple',
  'type',
  'zip',
])

const PYTHON_TOKEN_RE =
  /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_][A-Za-z0-9_]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g

function renderPythonHighlightedCode(code: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let keyIdx = 0

  const re = new RegExp(PYTHON_TOKEN_RE.source, 'g')
  while ((match = re.exec(code)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex += 1
      continue
    }
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index))
    }
    const token = match[0]
    let cls = ''
    if (token.startsWith('#')) {
      cls = 'text-slate-400 italic'
    } else if (token.startsWith('"') || token.startsWith("'")) {
      cls = 'text-emerald-300'
    } else if (token.startsWith('@')) {
      cls = 'text-amber-300'
    } else if (/^\d/.test(token)) {
      cls = 'text-orange-300'
    } else if (PYTHON_KEYWORDS.has(token)) {
      cls = 'text-violet-300 font-semibold'
    } else if (PYTHON_BUILTINS.has(token)) {
      cls = 'text-sky-300'
    }

    if (cls) {
      nodes.push(
        <span key={`py-${keyIdx++}`} className={cls}>
          {token}
        </span>
      )
    } else {
      nodes.push(token)
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex))
  }
  return nodes
}

function isSafeHref(rawUrl: string): boolean {
  const trimmed = rawUrl.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:'
  } catch {
    return false
  }
}

const INLINE_TOKEN_RE =
  /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|(?<!\*)\*[^*\n]+\*(?!\*)|(?<![A-Za-z0-9_])_[^_\n]+_(?![A-Za-z0-9_]))/g

function renderInline(text: string, keyPrefix = 'in'): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let idx = 0

  const re = new RegExp(INLINE_TOKEN_RE.source, 'g')
  while ((match = re.exec(text)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex += 1
      continue
    }
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    const key = `${keyPrefix}-${idx++}`

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 font-mono text-[0.85em] text-text-h break-words"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const href = linkMatch[2].trim()
        const isExternal = href.startsWith('http://') || href.startsWith('https://')
        nodes.push(
          <a
            key={key}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer nofollow' : undefined}
            className="text-primary underline hover:opacity-80 break-all"
          >
            {linkMatch[1]}
          </a>
        )
      } else {
        nodes.push(linkMatch ? linkMatch[1] : token)
      }
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key} className="font-semibold text-text-h">
          {renderInline(token.slice(2, -2), `${key}-b`)}
        </strong>
      )
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), `${key}-i`)}
        </em>
      )
    } else {
      nodes.push(token)
    }

    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'paragraph'; lines: string[] }

function parseMarkdownBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Fenced code block
    const fenceMatch = /^\s*```([A-Za-z0-9_-]*)\s*$/.exec(line)
    if (fenceMatch) {
      const lang = fenceMatch[1].toLowerCase()
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i])
        i += 1
      }
      if (i < lines.length && /^\s*```\s*$/.test(lines[i])) {
        i += 1
      }
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') })
      continue
    }

    if (!line.trim()) {
      i += 1
      continue
    }

    // Heading (# .. ####)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line.trim())
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      })
      i += 1
      continue
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, '').trim())
        i += 1
      }
      blocks.push({ type: 'ul', items })
      continue
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim())
        i += 1
      }
      blocks.push({ type: 'ol', items })
      continue
    }

    // Paragraph (stop at blank line, heading, fence, or list start)
    const paraLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^\s*```/.test(lines[i]) &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i])
      i += 1
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', lines: paraLines })
    }
  }

  return blocks
}

export function MarkdownContent({ content }: { content: string }) {
  const blocks = parseMarkdownBlocks(content)

  return (
    <div className="space-y-2.5 text-sm leading-relaxed break-words min-w-0">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          const Tag = (`h${Math.min(4, Math.max(2, block.level + 1))}` as 'h2' | 'h3' | 'h4')
          const sizeClass =
            block.level === 1
              ? 'text-base font-bold text-text-h'
              : block.level === 2
                ? 'text-[15px] font-bold text-text-h'
                : 'text-sm font-semibold text-text-h'
          return (
            <Tag key={idx} className={sizeClass}>
              {renderInline(block.text, `h-${idx}`)}
            </Tag>
          )
        }

        if (block.type === 'code') {
          const isPython = block.lang === 'python' || block.lang === 'py'
          return (
            <div
              key={idx}
              className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 text-slate-100 my-2"
            >
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800/90 border-b border-slate-700 text-[11px] font-mono text-slate-300">
                <span>{block.lang || 'code'}</span>
              </div>
              <pre className="p-3 overflow-x-auto text-xs leading-relaxed font-mono">
                <code className={block.lang ? `language-${block.lang}` : undefined}>
                  {isPython ? renderPythonHighlightedCode(block.code) : block.code}
                </code>
              </pre>
            </div>
          )
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInline(item, `ul-${idx}-${itemIdx}`)}</li>
              ))}
            </ul>
          )
        }

        if (block.type === 'ol') {
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInline(item, `ol-${idx}-${itemIdx}`)}</li>
              ))}
            </ol>
          )
        }

        return (
          <p key={idx}>
            {block.lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {lineIdx > 0 && <br />}
                {renderInline(line, `p-${idx}-${lineIdx}`)}
              </React.Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}
