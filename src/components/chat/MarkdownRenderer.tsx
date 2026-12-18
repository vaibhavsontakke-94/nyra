import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { copyText } from '../../utils'

interface MarkdownRendererProps {
  content: string
  showCitations: boolean
  onCitation: (reference: string) => void
}

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; rows: string[][] }
  | { type: 'code'; language: string; code: string }

function parseBlocks(markdown: string): Block[] {
  const blocks: Block[] = []
  const codePattern = /```(\w*)\n([\s\S]*?)```/g
  let cursor = 0
  let match: RegExpExecArray | null

  const parseText = (text: string) => {
    const lines = text.split('\n')
    let paragraph: string[] = []
    let list: string[] | null = null
    let ordered = false
    let table: string[][] | null = null

    const flush = () => {
      if (list) {
        blocks.push({ type: 'list', ordered, items: list })
        list = null
      }
      if (table) {
        blocks.push({ type: 'table', rows: table })
        table = null
      }
      if (paragraph.length) {
        blocks.push({ type: 'paragraph', text: paragraph.join(' ') })
        paragraph = []
      }
    }

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) {
        flush()
        continue
      }
      if (trimmed.startsWith('## ')) {
        flush()
        blocks.push({ type: 'heading', text: trimmed.slice(3) })
        continue
      }
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        if (!table) table = []
        const cells = trimmed.slice(1, -1).split('|').map((cell) => cell.trim())
        if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue
        table.push(cells)
        continue
      }
      const bullet = trimmed.match(/^-\s+(.*)$/)
      const numbered = trimmed.match(/^\d+\.\s+(.*)$/)
      if (bullet || numbered) {
        if (paragraph.length) paragraph = []
        if (table) table = null
        if (!list || ordered !== Boolean(numbered)) {
          if (list) blocks.push({ type: 'list', ordered, items: list })
          list = []
          ordered = Boolean(numbered)
        }
        list.push((bullet ?? numbered)![1])
        continue
      }
      if (list) {
        blocks.push({ type: 'list', ordered, items: list })
        list = null
      }
      if (table) {
        blocks.push({ type: 'table', rows: table })
        table = null
      }
      paragraph.push(trimmed)
    }
    flush()
  }

  while ((match = codePattern.exec(markdown)) !== null) {
    parseText(markdown.slice(cursor, match.index))
    blocks.push({ type: 'code', language: match[1] || 'text', code: match[2].replace(/\n$/, '') })
    cursor = match.index + match[0].length
  }
  parseText(markdown.slice(cursor))
  return blocks
}

function renderInline(text: string, showCitations: boolean, onCitation: (reference: string) => void): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/g
  const parts = text.split(pattern).filter(Boolean)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="inline-code">{part.slice(1, -1)}</code>
    }
    const citation = part.match(/^\[(\d+)\]$/)
    if (citation) {
      if (!showCitations) return null
      return (
        <button
          key={index}
          type="button"
          className="citation"
          onClick={() => onCitation(citation[1])}
          data-tooltip={`Open reference ${citation[1]}`}
        >
          {citation[1]}
        </button>
      )
    }
    return <span key={index}>{part}</span>
  })
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyText(code)
    if (success) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <div className="code-block">
      <div className="code-head">
        <span>{language}</span>
        <button type="button" onClick={handleCopy}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  )
}

export function MarkdownRenderer({ content, showCitations, onCitation }: MarkdownRendererProps) {
  const blocks = useMemo(() => parseBlocks(content), [content])

  return (
    <div className="markdown">
      {blocks.map((block, index) => {
        if (block.type === 'heading') return <h3 key={index}>{renderInline(block.text, showCitations, onCitation)}</h3>
        if (block.type === 'paragraph') return <p key={index}>{renderInline(block.text, showCitations, onCitation)}</p>
        if (block.type === 'code') return <CodeBlock key={index} language={block.language} code={block.code} />
        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul'
          return (
            <ListTag key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInline(item, showCitations, onCitation)}</li>
              ))}
            </ListTag>
          )
        }
        return (
          <div className="table-wrap" key={index}>
            <table>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex}>{renderInline(cell, showCitations, onCitation)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}
