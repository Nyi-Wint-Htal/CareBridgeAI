import { toPlainText } from './richText'

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

/** Opens a print-friendly window. AI text is escaped, never injected as HTML. */
export function printText(title: string, text: string) {
  const w = window.open('', '_blank')
  if (!w) return false
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>body{font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;color:#23253a;max-width:720px;margin:40px auto;padding:0 24px}
h1{font-size:22px;margin:0 0 4px}small{color:#6b6e86}pre{white-space:pre-wrap;font:inherit;margin-top:24px}
footer{margin-top:32px;padding-top:12px;border-top:1px solid #ddd;color:#6b6e86;font-size:13px}</style></head>
<body><h1>${escapeHtml(title)}</h1><small>${escapeHtml(new Date().toLocaleString())}</small>
<pre>${escapeHtml(toPlainText(text))}</pre>
<footer>Prepared with CareBridge AI. AI-generated draft — review it and discuss with a qualified healthcare professional. Not a diagnosis.</footer>
</body></html>`)
  w.document.close()
  w.focus()
  w.print()
  return true
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(toPlainText(text))
    return true
  } catch {
    return false
  }
}
