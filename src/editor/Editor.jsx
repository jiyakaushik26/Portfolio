import { useEffect, useMemo, useState } from 'react'
import { X, Check, Copy, Download, RotateCcw } from 'lucide-react'
import { findMissing, useContent } from '../data/ContentContext'

/*
  Live content editor — open the site with #edit-content.
  Edits apply instantly and are saved as a draft in this browser.
  To publish them: "Copy all JSON" → paste over src/data/content.json → redeploy.
*/
const LABELS = {
  profile: 'Profile & intro', links: 'Links (GitHub, LinkedIn, email, resume)', skills: 'Skills', securapay: 'SecuraPay case study',
  projects: 'Featured projects (SIH, HapticGuide, …)', webProjects: 'Smaller web projects', experience: 'Experience',
  icpc: 'ICPC', achievements: 'Achievements', competitive: 'Competitive programming (LeetCode, Codeforces stats)',
  openSource: 'Open source', research: 'AI research (Dawn)', meta: 'Meta',
}

export default function Editor({ onClose }) {
  const { content, base, update, reset, isDraft } = useContent()
  const keys = Object.keys(content)
  const [key, setKey] = useState('links')
  const [text, setText] = useState(() => JSON.stringify(content.links, null, 2))
  const [msg, setMsg] = useState(null)
  const missing = useMemo(() => findMissing(content), [content])

  useEffect(() => { setText(JSON.stringify(content[key], null, 2)); setMsg(null) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const apply = () => {
    try {
      const val = JSON.parse(text)
      update({ ...content, [key]: val })
      setMsg({ ok: true, t: 'Applied. Scroll the page to see it.' })
    } catch (e) {
      setMsg({ ok: false, t: `Not valid JSON: ${e.message}` })
    }
  }
  const copyAll = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(content, null, 2)); setMsg({ ok: true, t: 'Copied. Paste it over src/data/content.json.' }) } catch { setMsg({ ok: false, t: 'Clipboard blocked — select the text and copy manually.' }) }
  }
  const download = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'content.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <div className="editor" role="dialog" aria-modal="true" aria-label="Edit portfolio content">
      <div className="editor-scrim" onClick={onClose} />
      <div className="editor-panel">
        <div className="editor-head">
          <div>
            <div className="h-sub">Edit content</div>
            <div className="small muted">{isDraft ? 'Draft saved in this browser' : 'Showing content.json'}</div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close editor"><X size={18} /></button>
        </div>
        <div className="editor-body">
          <label className="small muted" htmlFor="ed-key">Section</label>
          <select id="ed-key" value={key} onChange={(e) => setKey(e.target.value)}>
            {keys.map((k) => <option key={k} value={k}>{LABELS[k] || k}</option>)}
          </select>
          <textarea id="ed-text" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} aria-label="JSON for this section" />
          {msg && <div className={msg.ok ? 'okmsg' : 'err'} role="status">{msg.t}</div>}
          <div className="row">
            <button className="btn btn-primary btn-sm" onClick={apply}><Check size={15} /> Apply</button>
            <button className="btn btn-sm" onClick={copyAll}><Copy size={15} /> Copy all JSON</button>
            <button className="btn btn-sm" onClick={download}><Download size={15} /> Download</button>
            <button className="btn btn-sm" onClick={() => { reset(); setMsg({ ok: true, t: 'Draft cleared.' }); setText(JSON.stringify(base[key] ?? null, null, 2)) }}><RotateCcw size={15} /> Reset</button>
          </div>
          <div>
            <div className="small muted" style={{ margin: '6px 0' }}>Still empty ({missing.length}) — these stay hidden on the site until filled:</div>
            <ul className="missing">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
          <p className="small dim">Tip: images go in <code>src/assets/shots/</code> and are referenced by file name. Empty links are hidden automatically, so there are never dead buttons.</p>
        </div>
      </div>
    </div>
  )
}
