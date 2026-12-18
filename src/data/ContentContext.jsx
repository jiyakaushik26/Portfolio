import { createContext, useContext, useMemo, useState } from 'react'
import base from './content.json'

/*
  All site text, links and project data live in ./content.json.
  - Permanent edits: change content.json and rebuild/redeploy.
  - Quick edits: open the site with #edit-content. Draft edits are kept in this
    browser only (localStorage) until you copy them back into content.json.
*/
const KEY = 'jk-portfolio-draft-v1'
const Ctx = createContext(null)

function readDraft() {
  try {
    const s = localStorage.getItem(KEY)
    return s ? JSON.parse(s) : null
  } catch {
    return null
  }
}

export function ContentProvider({ children }) {
  const [draft, setDraft] = useState(readDraft)
  const content = draft || base

  const value = useMemo(
    () => ({
      content,
      base,
      isDraft: !!draft,
      update(next) {
        setDraft(next)
        try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* storage unavailable */ }
      },
      reset() {
        setDraft(null)
        try { localStorage.removeItem(KEY) } catch { /* storage unavailable */ }
      },
    }),
    [content, draft],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useContent = () => useContext(Ctx)

/* Screenshots: drop images into src/assets/shots/ and reference them by file name in content.json */
const shots = import.meta.glob('../assets/shots/*', { eager: true, query: '?url', import: 'default' })
export function asset(file) {
  if (!file) return ''
  if (/^(https?:|data:|\/)/.test(file)) return file
  const hit = Object.entries(shots).find(([k]) => k.endsWith('/' + file))
  return hit ? hit[1] : ''
}

/* Fields still empty, shown in the editor so nothing is forgotten */
export function findMissing(c) {
  const out = []
  const chk = (v, label) => { if (v === undefined || v === null || String(v).trim() === '') out.push(label) }
  Object.entries(c.links || {}).forEach(([k, v]) => chk(v, `links.${k}`))
  ;(c.projects || []).forEach((p) => {
    chk(p.contribution, `${p.name}: your contribution`)
    chk(p.demo, `${p.name}: demo link`)
  })
  ;(c.webProjects || []).forEach((w) => { if (!w.repo && !w.demo) out.push(`${w.name}: repo or demo link`) })
  ;(c.competitive?.platforms || []).forEach((p) => {
    chk(p.url, `${p.name}: profile link`)
    if (p.statLabel) chk(p.stat, `${p.name}: ${p.statLabel}`)
  })
  chk(c.icpc?.year, 'ICPC: year')
  ;(c.achievements || []).forEach((a) => chk(a.date, `Achievement date: ${a.title}`))
  return out
}
