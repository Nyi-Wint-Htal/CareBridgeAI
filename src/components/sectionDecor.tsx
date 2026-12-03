import { BookMarked, Briefcase, ClipboardList, HelpCircle, Lightbulb, MessageCircleQuestion, Search, ShieldCheck, Sparkles, Tags, Target } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Picks an icon + colour for a section heading the AI produced.
 * Only decorates headings that exist — it never adds sections. Unknown or
 * non-English headings fall back to a neutral bookmark and rotating colours.
 */
const RULES: [RegExp, () => ReactNode, string][] = [
  [/safety|emergency|urgent/i, () => <ShieldCheck size={20} />, 'coral'],
  [/question/i, () => <MessageCircleQuestion size={20} />, 'lilac'],
  [/clarif|unclear|unknown|missing/i, () => <HelpCircle size={20} />, 'sun'],
  [/bring|prepare|take with/i, () => <Briefcase size={20} />, 'sky'],
  [/discuss|concern|main/i, () => <Target size={20} />, 'sun'],
  [/details|provided|summary/i, () => <ClipboardList size={20} />, 'mint'],
  [/simple|short|overview/i, () => <Sparkles size={20} />, 'mint'],
  [/key terms|terms|glossary|word/i, () => <Tags size={20} />, 'sky'],
  [/means|meaning|everyday|general/i, () => <Lightbulb size={20} />, 'sun'],
  [/look|check|search/i, () => <Search size={20} />, 'sky'],
]
const FALLBACK = ['mint', 'sky', 'lilac', 'sun', 'coral']

export function decorateSection(title: string, index: number) {
  const hit = RULES.find(([re]) => re.test(title))
  return hit ? { icon: hit[1](), tone: hit[2] } : { icon: <BookMarked size={20} />, tone: FALLBACK[index % FALLBACK.length] }
}
