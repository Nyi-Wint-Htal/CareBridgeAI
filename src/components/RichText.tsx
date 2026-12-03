import { Fragment, useMemo, type ReactNode } from 'react'
import { parseBlocks, toSections, tokenizeInline, type Block, type Section } from '../lib/richText'

export function Inline({ text }: { text: string }) {
  return (
    <>
      {tokenizeInline(text).map((t, i) =>
        t.kind === 'strong' ? (
          <strong key={i}>{t.text}</strong>
        ) : t.kind === 'em' ? (
          <em key={i}>{t.text}</em>
        ) : t.kind === 'code' ? (
          <code key={i}>{t.text}</code>
        ) : (
          <Fragment key={i}>{t.text}</Fragment>
        ),
      )}
    </>
  )
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === 'heading') return <h4 key={i} className="rt-h"><Inline text={b.text} /></h4>
        if (b.type === 'paragraph') return <p key={i}><Inline text={b.text} /></p>
        if (b.type === 'rule') return <hr key={i} />
        const List = b.ordered ? 'ol' : 'ul'
        return (
          <List key={i}>
            {b.items.map((it, j) => (
              <li key={j}>
                <Inline text={it} />
              </li>
            ))}
          </List>
        )
      })}
    </>
  )
}

/** Renders AI text as safe, readable rich text (no HTML injection). */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const blocks = useMemo(() => parseBlocks(text), [text])
  return (
    <div className={`rich-text ${className}`}>
      <Blocks blocks={blocks} />
    </div>
  )
}

/**
 * Renders the response as one card per heading the AI actually produced.
 * If the response has no headings it falls back to a single card.
 */
export function SectionCards({
  text,
  decorate,
}: {
  text: string
  decorate: (title: string, index: number) => { icon: ReactNode; tone: string }
}) {
  const sections: Section[] = useMemo(() => toSections(parseBlocks(text)), [text])
  if (sections.length <= 1 && !sections[0]?.title) return <RichText text={text} className="section-card section-card--plain" />
  return (
    <div className="section-cards">
      {sections.map((s, i) => {
        const d = decorate(s.title ?? '', i)
        return (
          <section key={i} className={`section-card tone-${d.tone}`} style={{ ['--i' as string]: i }}>
            {s.title && (
              <h3 className="section-card-title">
                <span className="section-card-icon" aria-hidden="true">
                  {d.icon}
                </span>
                <Inline text={s.title} />
              </h3>
            )}
            <div className="rich-text">
              <Blocks blocks={s.blocks} />
            </div>
          </section>
        )
      })}
    </div>
  )
}
