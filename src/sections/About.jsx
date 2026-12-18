import { useMemo, useState } from 'react'
import { GraduationCap, Code2, LayoutTemplate, Server, Database, Brain, Wrench } from 'lucide-react'
import { Reveal, SectionHead } from '../components/ui'

export function About({ c }) {
  const p = c.profile
  const facts = [
    { b: 'ICPC', s: `${c.icpc.title} qualifier, ${c.icpc.site}` },
    { b: 'Top 8', s: 'of 60 teams · Qualcomm Snapdragon Multiverse Hackathon' },
    { b: `${(c.openSource.prs || []).filter((x) => x.state === 'Merged').length} PRs`, s: 'merged into SymPy' },
    { b: p.education.graduationYear, s: `B.Tech CSE · ${p.education.currentSemester}` },
  ]
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="grid-2">
          <Reveal>
            <div className="kicker">About me</div>
            <p className="about-quote" id="about-title">
              {/* *word* in content.json renders in italics */}
              {p.brandStatement.split(/\*(.+?)\*/g).map((t, i) => (i % 2 ? <em key={i}>{t}</em> : t))}
            </p>
          </Reveal>
          <Reveal delay={0.1} className="about-body">
            {p.about.map((t, i) => <p key={i}>{t}</p>)}
            <div className="edu-card">
              <span className="ico"><GraduationCap size={20} /></span>
              <div>
                <div className="h-sub">{p.education.degree}</div>
                <div className="muted small">{p.education.college}, {p.education.location} · {p.education.currentSemester} · graduating {p.education.graduationYear}</div>
              </div>
            </div>
            <div className="row" style={{ marginTop: 26 }}>
              {p.interests.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
          </Reveal>
        </div>
        <Reveal className="facts">
          {facts.map((f) => <div className="fact" key={f.s}><b>{f.b}</b><span>{f.s}</span></div>)}
        </Reveal>
      </div>
    </section>
  )
}

const ICONS = { languages: Code2, frontend: LayoutTemplate, backend: Server, data: Database, ai: Brain, tools: Wrench }
const norm = (s) => s.toLowerCase().replace(/\.js$/, '').replace(/[^a-z0-9+]/g, '')

export function Skills({ c }) {
  const [sel, setSel] = useState(null)
  /* Which real projects use a selected skill — computed from project stacks */
  const used = useMemo(() => {
    if (!sel) return []
    const k = norm(sel)
    const alias = { googlegenerativeai: ['googlegemini', 'gemini'], retrievalaugmentedgeneration: ['langchain', 'chromadb'], embeddings: ['chromadb'], pdfprocessing: ['pypdf'], restapis: ['restapi', 'fastapi'] }
    const keys = [k, ...(alias[k] || [])]
    const list = [{ name: c.securapay.name, id: 'securapay', stack: c.securapay.stack }, ...c.projects.map((p) => ({ name: p.name, id: p.id, stack: p.stack }))]
    return list.filter((p) => p.stack.some((s) => keys.includes(norm(s))))
  }, [sel, c])

  return (
    <section className="section" id="skills" aria-labelledby="skills-title" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <SectionHead id="skills-title" kicker="Technical skills" title="Tools I reach for" lede="Grouped by what they help me do. Tap any skill to see which of my projects actually use it." />
        <div className="skills-grid">
          {c.skills.map((g, i) => {
            const Icon = ICONS[g.id] || Code2
            return (
              <Reveal key={g.id} delay={(i % 3) * 0.06} className="skill-card">
                <div className="top">
                  <div>
                    <div className="h-sub">{g.title}</div>
                    <div className="muted small">{g.blurb}</div>
                  </div>
                  <span className="ico"><Icon size={19} /></span>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  {g.items.map((s) => (
                    <button key={s} className="skill-chip" aria-pressed={sel === s} onClick={() => setSel(sel === s ? null : s)}>{s}</button>
                  ))}
                </div>
              </Reveal>
            )
          })}
        </div>
        <div className="skill-trace" aria-live="polite">
          {!sel && <span>Select a skill above to trace it to projects.</span>}
          {sel && used.length > 0 && <><span><b style={{ color: 'var(--ink)' }}>{sel}</b> shows up in</span>{used.map((p) => <a key={p.id} href={`#${p.id}`}>{p.name}</a>)}</>}
          {sel && used.length === 0 && <span><b style={{ color: 'var(--ink)' }}>{sel}</b> — part of my day-to-day toolkit and coursework, beyond the featured projects.</span>}
        </div>
      </div>
    </section>
  )
}
