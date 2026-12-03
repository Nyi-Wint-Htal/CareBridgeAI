/**
 * A tiny, safe Markdown-ish parser for AI responses.
 * It never produces HTML strings — the renderer builds React elements — so
 * model output can't inject markup.
 */

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'rule' }

export type Section = { title: string | null; blocks: Block[] }

const HEADING_MD = /^#{1,6}\s+(.+?)\s*#*$/
const HEADING_BOLD = /^\*\*(.+?)\*\*:?$/
const HEADING_COLON = /^([^.!?*:]{2,60}):$/
const BULLET = /^[-*•]\s+(.*)$/
const ORDERED = /^\d{1,2}[.)]\s+(.*)$/
const RULE = /^(-{3,}|\*{3,}|_{3,})$/

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let para: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null

  const flushPara = () => {
    if (para.length) blocks.push({ type: 'paragraph', text: para.join(' ') })
    para = []
  }
  const flushList = () => {
    if (list) blocks.push({ type: 'list', ...list })
    list = null
  }

  for (const rawLine of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim()
    if (!line) {
      flushPara()
      flushList()
      continue
    }
    let m: RegExpMatchArray | null
    if (RULE.test(line)) {
      flushPara(); flushList()
      blocks.push({ type: 'rule' })
    } else if ((m = line.match(HEADING_MD)) || (m = line.match(HEADING_BOLD)) || (m = line.match(HEADING_COLON))) {
      flushPara(); flushList()
      blocks.push({ type: 'heading', text: m[1].replace(/\*\*/g, '').replace(/:$/, '').trim() })
    } else if ((m = line.match(BULLET)) || (m = line.match(ORDERED))) {
      flushPara()
      const ordered = ORDERED.test(line)
      if (!list || list.ordered !== ordered) {
        flushList()
        list = { ordered, items: [] }
      }
      list.items.push(m[1])
    } else if (list && /^\s{2,}/.test(rawLine)) {
      // continuation of a list item
      list.items[list.items.length - 1] += ' ' + line
    } else {
      flushList()
      para.push(line)
    }
  }
  flushPara()
  flushList()
  return blocks
}

/** Group blocks under their headings. Content before the first heading becomes an untitled section. */
export function toSections(blocks: Block[]): Section[] {
  const sections: Section[] = []
  let current: Section = { title: null, blocks: [] }
  for (const b of blocks) {
    if (b.type === 'heading') {
      if (current.title !== null || current.blocks.length) sections.push(current)
      current = { title: b.text, blocks: [] }
    } else if (b.type !== 'rule') {
      current.blocks.push(b)
    }
  }
  if (current.title !== null || current.blocks.length) sections.push(current)
  return sections.filter((s) => s.blocks.length || s.title)
}

export type InlineToken = { kind: 'text' | 'strong' | 'em' | 'code'; text: string }

const INLINE = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\s][^*]*\*)/g

export function tokenizeInline(text: string): InlineToken[] {
  const out: InlineToken[] = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    const idx = m.index ?? 0
    if (idx > last) out.push({ kind: 'text', text: text.slice(last, idx) })
    const t = m[0]
    if (t.startsWith('**') || t.startsWith('__')) out.push({ kind: 'strong', text: t.slice(2, -2) })
    else if (t.startsWith('`')) out.push({ kind: 'code', text: t.slice(1, -1) })
    else out.push({ kind: 'em', text: t.slice(1, -1) })
    last = idx + t.length
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) })
  return out
}

/** Strip Markdown markers for plain-text copy/print. */
export function toPlainText(text: string) {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
}
