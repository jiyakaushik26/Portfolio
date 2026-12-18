import { useRef, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Briefcase, Trophy, Award, Users, Rocket, GraduationCap, GitPullRequest, Mail, FileText, Copy, Check, ArrowUpRight, FlaskConical, Code2, Pencil, ArrowUp } from 'lucide-react'
import { GitHubIcon, LinkedInIcon, LinkBtn, Reveal, SectionHead, Tilt } from '../components/ui'
import { asset } from '../data/ContentContext'
import { useReducedMotion } from '../hooks/useMedia'

/* ───────── Experience ───────── */
export function Experience({ c }) {
  const p = c.profile
  return (
    <section className="section" id="experience" aria-labelledby="exp-title">
      <div className="wrap">
        <SectionHead id="exp-title" kicker="Experience" title={<>Where I've <span className="serif-it">worked</span></>} lede="Practical work with real financial data, alongside my degree." />
        <div className="timeline">
          {c.experience.map((e) => (
            <Reveal key={e.company} className="t-item">
              <div className="card exp-card">
                <div>
                  <span className="pill accent"><span className="dot" />{e.period}</span>
                  <h3 className="co">{e.company}</h3>
                  <div className="h-sub" style={{ marginTop: 6, fontWeight: 500 }}>{e.role}</div>
                  <div className="row" style={{ gap: 7, marginTop: 20 }}>{e.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                </div>
                <ul className="ticks" style={{ alignSelf: 'center' }}>{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </Reveal>
          ))}
          <Reveal className="t-item">
            <div className="card exp-card">
              <div>
                <span className="pill gray"><span className="dot" />Class of {p.education.graduationYear}</span>
                <h3 className="co">{p.education.college}</h3>
                <div className="h-sub" style={{ marginTop: 6, fontWeight: 500 }}>{p.education.degree}</div>
              </div>
              <div style={{ alignSelf: 'center' }} className="muted">Currently in my {p.education.currentSemester}, {p.education.location}. Also President of Nex-Cell, the entrepreneurship society on campus.</div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ───────── Achievements (animated timeline) ───────── */
const ACH_ICON = { cp: Trophy, hackathon: Award, leadership: Users, oss: GitPullRequest, academic: GraduationCap }
export function Achievements({ c }) {
  const ref = useRef()
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <section className="section" id="achievements" aria-labelledby="ach-title" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <SectionHead id="ach-title" kicker="Achievements & leadership" title={<>Milestones <span className="serif-it muted">so far</span></>} lede="Contests, hackathons, leadership and academics." />
        <div className="timeline" ref={ref}>
          <div className="ach-list">
            {c.achievements.map((a, i) => {
              const I = ACH_ICON[a.type] || Rocket
              return (
                <Reveal key={a.title} delay={Math.min(i, 4) * 0.04} className={`ach t-item ${a.highlight ? 'hl' : ''}`}>
                  <span className="ico"><I size={22} /></span>
                  <div><h3>{a.title}</h3><p>{a.detail}</p></div>
                  {a.date && <span className="date">{a.date}</span>}
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────── ICPC ───────── */
export function ICPC({ c }) {
  const i = c.icpc
  return (
    <section className="section icpc" id="icpc" aria-labelledby="icpc-title">
      <div className="wrap icpc-grid">
        <Reveal>
          <div className="kicker">Competitive programming milestone</div>
          <h2 id="icpc-title">Qualified for the <em>ICPC Asia West</em> Regional</h2>
          <p className="lede muted" style={{ color: '#3d4047' }}>{i.description}</p>
          <div className="stat-row">
            <div><b>ICPC</b><span>International Collegiate Programming Contest</span></div>
            <div><b>Asia West</b><span>Regional round</span></div>
            <div><b>{i.site}</b><span>Regional site{i.year ? ` · ${i.year}` : ''}</span></div>
          </div>
          <div className="row" style={{ marginTop: 30 }}>
            <a href="#cp" className="btn">My competitive programming</a>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="medal-wrap">
          <Tilt max={14} className="medal" style={{ transition: 'transform .5s cubic-bezier(.2,.7,.2,1)' }}>
            <div className="m-in">
              <Trophy size={30} color="#c9a24a" />
              <span className="m-top">ICPC · Asia West</span>
              <span className="m-big">Regional</span>
              <span className="m-sub">{i.site}</span>
              <span className="m-label">{i.label}</span>
            </div>
          </Tilt>
        </Reveal>
      </div>
    </section>
  )
}

/* ───────── Competitive programming ───────── */
const TOPIC_CODE = { Arrays: 'a[i]', 'Binary Search': 'lo<hi', Recursion: 'f(n-1)', Trees: 'root->l', 'Dynamic Programming': 'dp[i][j]', 'Sliding Window': '[l, r)', STL: 'std::map' }
export function Competitive({ c }) {
  const cp = c.competitive
  const plats = cp.platforms.filter((p) => p.url || p.stat)
  return (
    <section className="section" id="cp" aria-labelledby="cp-title">
      <div className="wrap">
        <SectionHead id="cp-title" kicker="Competitive programming" title={<>Thinking in <span className="serif-it">C++</span></>} lede="Contest practice and data structures & algorithms work that led to the ICPC regional." />
        <div className="topic-grid">
          {cp.topics.map((t, i) => (
            <Reveal key={t} delay={i * 0.04} className="topic"><code>{TOPIC_CODE[t] || '{ }'}</code><span>{t}</span></Reveal>
          ))}
        </div>
        {plats.length > 0 && (
          <div className="plat-grid" style={{ marginTop: 14 }}>
            {plats.map((p) => {
              const inner = (
                <>
                  <span className="row" style={{ justifyContent: 'space-between' }}><span className="h-sub">{p.name}</span><Code2 size={18} className="muted" /></span>
                  {p.stat && <span><b>{p.stat}</b> <span className="small muted">{p.statLabel}</span></span>}
                  {p.url && <span className="go">{/github/.test(p.url) ? 'View repository' : 'View profile'} <ArrowUpRight size={14} /></span>}
                </>
              )
              return p.url
                ? <a key={p.name} className="plat" href={p.url} target="_blank" rel="noopener noreferrer">{inner}</a>
                : <div key={p.name} className="plat">{inner}</div>
            })}
          </div>
        )}
        {cp.statsNote && plats.some((p) => p.stat) && <p className="small dim" style={{ marginTop: 12 }}>{cp.statsNote}</p>}
      </div>
    </section>
  )
}

/* ───────── Open source ───────── */
export function OpenSource({ c }) {
  const os = c.openSource
  const prs = os.prs || []
  const merged = prs.filter((p) => p.state === 'Merged')
  const review = prs.filter((p) => p.state !== 'Merged')
  const feat = prs.find((p) => p.featured) || merged[0]
  return (
    <section className="section" id="open-source" aria-labelledby="os-title">
      <div className="wrap">
        <SectionHead id="os-title" kicker="Open source" title={<>Contributing <span className="serif-it muted">upstream</span></>} lede={os.summary} />
        <div className="os-stats">
          <div><b>{merged.length}</b><span>merged into sympy/sympy</span></div>
          <div><b>{review.length}</b><span>open, in review</span></div>
          <div><b>{new Set(prs.map((p) => p.area?.split(' ')[0])).size}</b><span>areas: typing, simplify, matrices, number theory</span></div>
        </div>
        {feat && (
          <Reveal className="pr" style={{ marginTop: 26 }}>
            <div className="pr-top">
              <span className="merged"><GitPullRequest size={15} />{feat.state}</span>
              <span><GitHubIcon size={15} /> <b style={{ color: 'var(--ink)' }}>sympy/sympy</b> #{feat.number}</span>
              {feat.date && <span>{feat.date}</span>}
              {feat.mergedBy && <span>merged by {feat.mergedBy}</span>}
            </div>
            <div className="pr-body">
              <div>
                <h3 className="h-card">{feat.title}</h3>
                <p className="muted" style={{ marginTop: 14 }}>{feat.summary}</p>
                <div className="row" style={{ gap: 7, marginTop: 18 }}>{feat.area.split(' · ').map((t) => <span key={t} className="chip">{t}</span>)}</div>
                <div className="row" style={{ marginTop: 24 }}>
                  <LinkBtn href={feat.url} icon={<GitPullRequest size={16} />} variant="btn-primary">View pull request</LinkBtn>
                  <LinkBtn href={feat.issue} size="btn-sm">Related issue</LinkBtn>
                </div>
              </div>
              {feat.screenshot && asset(feat.screenshot) && (
                <figure className="shot" style={{ margin: 0 }}>
                  <img src={asset(feat.screenshot)} alt={`Pull request #${feat.number} on GitHub, marked Merged`} loading="lazy" style={{ aspectRatio: 'auto' }} />
                  <figcaption>The merged pull request on GitHub</figcaption>
                </figure>
              )}
            </div>
          </Reveal>
        )}
        <div className="pr-list">
          {prs.filter((p) => p !== feat).map((p) => (
            <a key={p.number} className="pr-row" href={p.url} target="_blank" rel="noopener noreferrer">
              <span className={`pr-state ${p.state === 'Merged' ? 'm' : 'o'}`}><GitPullRequest size={13} />{p.state}</span>
              <span className="pr-t"><b>{p.title}</b>{p.summary && <span>{p.summary}</span>}</span>
              <span className="pr-n">#{p.number}{p.mergedBy ? ` · merged by ${p.mergedBy}` : ''}</span>
            </a>
          ))}
        </div>
        {os.repo && <div className="row" style={{ marginTop: 18 }}><LinkBtn href={os.repo} icon={<GitHubIcon size={16} />} size="btn-sm">All my SymPy pull requests</LinkBtn></div>}
      </div>
    </section>
  )
}

/* ───────── AI research ───────── */
export function Research({ c }) {
  const r = c.research
  return (
    <section className="section lab" id="research" aria-labelledby="res-title">
      <div className="wrap">
        <div className="sec-head">
          <Reveal>
            <div className="kicker" style={{ color: 'var(--cool)' }}><FlaskConical size={15} /> {r.label}</div>
            <h2 className="h-section" id="res-title">{r.name.split('—')[0]}<span className="serif-it muted">— {r.name.split('—')[1]?.trim()}</span></h2>
          </Reveal>
          <Reveal delay={0.1}><p className="lede">{r.description}</p></Reveal>
        </div>
        <Reveal>
          <div className="small muted" style={{ marginBottom: 12 }}>What I evaluate</div>
          <div className="dims">{r.dimensions.map((d) => <span key={d} className="dim-chip">{d}</span>)}</div>
        </Reveal>
        <div className="exp-cards" style={{ marginTop: 40 }}>
          {r.methodology.map((m, i) => (
            <Reveal key={m.step} delay={i * 0.06} className="exp">
              <span className="tag">exp/{m.step.toLowerCase()}</span>
              <h3>{m.step}</h3>
              <p>{m.detail}</p>
            </Reveal>
          ))}
        </div>
        <Reveal style={{ marginTop: 40 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 className="h-sub">Results so far</h3>
            <span className="pill cool"><span className="dot" />Exploratory</span>
          </div>
          <div className="res-grid">
            {r.results.map((x) => <div className="res" key={x.label}><b>{x.value}</b><span>{x.label}</span><small>{x.sub}</small></div>)}
          </div>
          <p className="small dim" style={{ marginTop: 14 }}>{r.disclaimer}</p>
        </Reveal>
      </div>
    </section>
  )
}

/* ───────── Contact ───────── */
export function Contact({ c }) {
  const [copied, setCopied] = useState(false)
  const l = c.links
  const copy = async () => {
    try { await navigator.clipboard.writeText(l.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* clipboard blocked */ }
  }
  const cards = [
    l.email && { href: `mailto:${l.email}`, icon: <Mail size={20} />, label: 'Email', value: l.email, ext: false },
    l.linkedin && { href: l.linkedin, icon: <LinkedInIcon size={20} />, label: 'LinkedIn', value: 'Jiya Kaushik', ext: true },
    l.github && { href: l.github, icon: <GitHubIcon size={20} />, label: 'GitHub', value: l.github.replace(/^https?:\/\/(www\.)?/, ''), ext: true },
    l.resume && { href: l.resume, icon: <FileText size={20} />, label: 'Resume', value: 'View / download PDF', ext: true },
  ].filter(Boolean)
  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <Reveal>
          <div className="kicker">Contact</div>
          <h2 className="contact-big" id="contact-title">Let's build <em>something</em>.</h2>
          <p className="lede">{c.profile.availability}</p>
          {l.email && (
            <div className="row" style={{ marginTop: 26 }}>
              <a href={`mailto:${l.email}`} className="btn btn-accent"><Mail size={16} /> {l.email}</a>
              <button className="btn" onClick={copy} aria-live="polite">{copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy email</>}</button>
            </div>
          )}
        </Reveal>
        <div className="contact-grid">
          {cards.map((k, i) => (
            <Reveal key={k.label} delay={i * 0.05}>
              <a className="c-card" href={k.href} {...(k.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                <span className="top">{k.icon}<ArrowUpRight size={18} /></span>
                <small>{k.label}</small>
                <b>{k.value}</b>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer({ c }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <span>© {new Date().getFullYear()} {c.profile.name} · Built with React, Three.js and a lot of curiosity.</span>
        <span className="row" style={{ gap: 18 }}>
          {/* Editor link shows while developing; on the live site open /#edit-content directly */}
          {import.meta.env.DEV && <a href="#edit-content" className="row" style={{ gap: 6 }}><Pencil size={14} /> Edit content</a>}
          <a href="#top" className="row" style={{ gap: 6 }}><ArrowUp size={14} /> Back to top</a>
        </span>
      </div>
    </footer>
  )
}
