import { ArrowDown, Award, Code2, AlertTriangle, Info, Users } from 'lucide-react'
import { GitHubIcon, LinkBtn, ProjectLinks, Reveal, SectionHead, Tilt } from '../components/ui'
import { asset } from '../data/ContentContext'
import { GymViz, HapticViz, OracleViz, RagViz, SihViz } from '../projects/Visuals'

export function LeadCard({ sp }) {
  const front = asset(sp.screens?.[0]?.file)
  const back = asset(sp.screens?.[2]?.file)
  return (
    <Reveal>
      <Tilt max={4} className="lead-card">
        <div>
          <span className="pill accent"><span className="dot" />{sp.badge}</span>
          <h3 className="h-display" style={{ marginTop: 22 }}>{sp.name}</h3>
          <p className="lead-tag">{sp.tagline}</p>
          <div className="row" style={{ marginTop: 22 }}>
            <span className="pill cool"><span className="dot" />{sp.statusLabel}</span>
            <span className="small" style={{ color: '#9fb0d6' }}>{sp.category}</span>
          </div>
          <ul className="ticks" style={{ marginTop: 26, '--pa': 'var(--sp-cyan)' }}>
            {sp.features.slice(0, 4).map((f) => <li key={f.id} style={{ color: '#c5d2f0' }}>{f.title}</li>)}
          </ul>
          <div className="row" style={{ marginTop: 30 }}>
            <a href="#securapay" className="btn btn-primary">Read the case study <ArrowDown size={16} /></a>
            <LinkBtn href={sp.repo} icon={<GitHubIcon size={17} />}>Source</LinkBtn>
            <LinkBtn href={sp.demo}>Prototype</LinkBtn>
          </div>
        </div>
        <div className="lead-phone" aria-hidden="true">
          {back && <div className="phone back"><img src={back} alt="" loading="lazy" /></div>}
          {front && <div className="phone tilt"><img src={front} alt="" loading="lazy" /></div>}
        </div>
      </Tilt>
    </Reveal>
  )
}

function Block({ title, children }) {
  return <div className="p-block"><h4>{title}</h4>{children}</div>
}

function Visual({ p }) {
  switch (p.visual) {
    case 'sih': return <SihViz accent={p.accent} />
    case 'haptic': return <HapticViz accent={p.accent} />
    case 'oracle': return <OracleViz accent={p.accent} image={p.image} steps={p.architecture} />
    case 'rag': return <RagViz accent={p.accent} pipeline={p.pipeline} />
    case 'gym': return <GymViz accent={p.accent} roles={p.roles} />
    default: return p.image ? <div className="visual-frame"><img src={asset(p.image)} alt={p.name} /></div> : null
  }
}

export function Showcase({ p, i = 0 }) {
  const flip = i % 2 === 1
  return (
    <article className={`project ${flip ? 'flip' : ''}`} id={p.id} style={{ '--pa': p.accent }} aria-labelledby={`${p.id}-t`}>
      <div className="project-grid">
        <Reveal className="project-visual"><Visual p={p} /></Reveal>
        <Reveal delay={0.08}>
          <div className="kicker">{p.category}</div>
          <h3 className="h-card" id={`${p.id}-t`}>{p.name}</h3>
          {p.achievement && <div className="badge-ach"><Award size={18} />{p.achievement}</div>}
          <p className="lede" style={{ color: 'var(--ink)', marginTop: 18 }}>{p.summary}</p>
          {p.problem && <Block title="Problem"><p>{p.problem}</p></Block>}
          {p.solution && <Block title="Solution"><p>{p.solution}</p></Block>}
          {p.highlights?.length > 0 && <Block title="Highlights"><ul className="ticks">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul></Block>}
          {p.contribution && <Block title="My contribution"><p>{p.contribution}</p></Block>}
          <Block title="Technology stack"><div className="row" style={{ gap: 7 }}>{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div></Block>
          <div className="meta-line"><span><b>Status</b> · {p.status}</span></div>
          <ProjectLinks repo={p.repo} demo={p.demo} extra={p.extraLinks} />
        </Reveal>
      </div>
    </article>
  )
}

export function SihFeature({ p }) {
  const shots = (p.screens || []).map((s) => ({ ...s, src: asset(s.file) })).filter((s) => s.src)
  return (
    <article className="project" id={p.id} style={{ '--pa': p.accent }} aria-labelledby="sih-t">
      <Reveal className="sih-head">
        <div>
          <div className="kicker">{p.category}</div>
          <h3 className="h-card" id="sih-t" style={{ fontSize: 'clamp(44px, 5.4vw, 72px)' }}>{p.name}</h3>
          <div className="serif-it muted" style={{ fontSize: 'clamp(20px, 2vw, 26px)', marginTop: 6 }}>{p.fullName?.split('—')[1]?.trim()}</div>
          <p className="lede" style={{ color: 'var(--ink)' }}>{p.summary}</p>
        </div>
        <dl className="ps-card">
          <dt>Idea ID</dt><dd>{p.ideaId}</dd>
          <dt>Problem</dt><dd>{p.psTitle}</dd>
          <dt>Team</dt><dd className="row" style={{ gap: 6 }}><Users size={14} /> {p.team} · team project</dd>
        </dl>
      </Reveal>

      <div className="project-grid">
        <Reveal className="project-visual"><Visual p={p} /></Reveal>
        <Reveal delay={0.08}>
          <Block title="Problem"><p>{p.problem}</p></Block>
          <Block title="Solution"><p>{p.solution}</p></Block>
          {p.modules.map((m) => (
            <Block key={m.title} title={m.title}><ul className="ticks">{m.items.map((x) => <li key={x}>{x}</li>)}</ul></Block>
          ))}
          <Block title="Architecture">
            <div className="flow-strip">{p.architecture.map((a, k) => <span key={a} style={{ display: 'contents' }}>{k > 0 && <i>→</i>}<span>{a}</span></span>)}</div>
          </Block>
          {p.contribution && <Block title="My contribution"><p>{p.contribution}</p></Block>}
          <Block title="Technology stack"><div className="row" style={{ gap: 7 }}>{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div></Block>
          <p className="small dim" style={{ marginTop: 18 }}>{p.teamNote}</p>
        </Reveal>
      </div>

      {shots.length > 0 && (
        <Reveal className="shots-2" style={{ marginTop: 50 }}>
          {shots.map((s) => (
            <figure className="shot" key={s.file} style={{ margin: 0 }}>
              <img src={s.src} alt={s.caption} loading="lazy" />
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </Reveal>
      )}

      <Reveal style={{ marginTop: 40 }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <h4 className="h-sub">{p.results.label}</h4>
          <span className="pill warn"><span className="dot" />Synthetic data</span>
        </div>
        <div className="result-grid">
          {p.results.items.map((r) => <div className="result" key={r.label}><b>{r.value}</b><span>{r.label}</span><small>{r.sub}</small></div>)}
        </div>
        <div className="grid-2" style={{ gap: 12, marginTop: 12 }}>
          <div className="note cool"><Info size={17} style={{ flex: 'none', marginTop: 2 }} />{p.results.external}</div>
          <div className="note"><AlertTriangle size={17} style={{ flex: 'none', marginTop: 2 }} />{p.results.disclaimer}</div>
        </div>
        <ProjectLinks repo={p.repo} demo={p.demo} extra={p.extraLinks} demoLabel="Live demo (may take ~30 s to wake)" />
      </Reveal>
    </article>
  )
}

export default function Work({ c }) {
  const [sih, ...rest] = c.projects
  const all = [c.securapay, ...c.projects]
  return (
    <section className="section" id="work" aria-labelledby="work-title" style={{ paddingBottom: 40 }}>
      <div className="wrap">
        <SectionHead id="work-title" kicker="Featured projects" title={<>Things I've <span className="serif-it">built</span></>} lede="A startup I'm building, a hackathon system for spacecraft components, accessibility hardware, agentic AI and full-stack apps — each with its source code." />
        <LeadCard sp={c.securapay} />
        <nav className="proj-index" aria-label="Projects">
          {all.slice(1).map((p) => <a key={p.id} href={`#${p.id}`}><b>{p.name}</b><span>{p.category.split('·')[0]}</span></a>)}
        </nav>
        {sih?.id === 'sih' ? <SihFeature p={sih} /> : sih && <Showcase p={sih} i={0} />}
        {rest.map((p, i) => <Showcase key={p.id} p={p} i={i + 1} />)}
        <WebGallery items={c.webProjects} />
      </div>
    </section>
  )
}

export function WebGallery({ items }) {
  return (
    <div className="project" id="more-projects">
      <SectionHead kicker="More projects" title={<>Smaller builds <span className="serif-it muted">&amp; practice</span></>} lede="Where I learned the web: games, API apps and UI clones." />
      <div className="gallery">
        {items.map((w, i) => (
          <Reveal key={w.name} delay={(i % 4) * 0.04} className="tile">
            <span className="kind">{w.kind}</span>
            <b>{w.name}</b>
            <span className="stk">{w.stack}</span>
            {(w.repo || w.demo) && (
              <span className="lk">
                {w.repo && <a href={w.repo} target="_blank" rel="noopener noreferrer"><Code2 size={13} /> Code</a>}
                {w.demo && <a href={w.demo} target="_blank" rel="noopener noreferrer">Live ↗</a>}
              </span>
            )}
          </Reveal>
        ))}
      </div>
    </div>
  )
}
