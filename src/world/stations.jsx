import { asset } from '../data/ContentContext'
import { GitHubIcon, LinkBtn, STATUS } from '../components/ui'
import { FlowDemo } from '../sections/SecuraPay'
import { GymViz, HapticViz, OracleViz, RagViz, SihViz } from '../projects/Visuals'

/*
  What you find inside each island's building.
  Each station = one object in the room (obj) with a signpost (label) that opens a card (title + body).
  Everything is read from content.json, so editing content.json updates the rooms too.
  Objects: board, desk, shelf, frames, trophy, chest, armchair, kiosk, mailbox
*/

const Chips = ({ items }) => <div className="row" style={{ gap: 7 }}>{items.map((t) => <span key={t} className="chip">{t}</span>)}</div>
const Ticks = ({ items }) => <ul className="ticks">{items.map((t) => <li key={t}>{t}</li>)}</ul>
const Gallery = ({ files }) => (
  <div className="st-gallery">
    {files.map((f) => asset(f.file) && (
      <figure key={f.file}><img src={asset(f.file)} alt={f.caption || ''} loading="lazy" />{f.caption && <figcaption>{f.caption}</figcaption>}</figure>
    ))}
  </div>
)
const Links = ({ repo, demo, extra = [], demoLabel }) => (
  <div className="row" style={{ gap: 8 }}>
    <LinkBtn href={repo} icon={<GitHubIcon size={15} />} variant="btn-primary" size="btn-sm">Source code</LinkBtn>
    <LinkBtn href={demo} size="btn-sm">{demoLabel || 'Live demo'}</LinkBtn>
    {extra.map((x) => <LinkBtn key={x.url} href={x.url} size="btn-sm">{x.label}</LinkBtn>)}
  </div>
)
const VIZ = { sih: SihViz, haptic: HapticViz, oracle: OracleViz, rag: RagViz, gym: GymViz }

function projectStations(p) {
  const out = [{ key: 'problem', obj: 'board', label: 'The problem', title: 'The problem', body: <p>{p.problem}</p> }]
  if (p.id === 'sih') {
    out.push({ key: 'how', obj: 'desk', label: 'How it works', title: 'Two modules', body: <>{p.solution && <p>{p.solution}</p>}{p.modules.map((m) => <div key={m.title} style={{ marginTop: 12 }}><b>{m.title}</b><Ticks items={m.items} /></div>)}</> })
    out.push({ key: 'results', obj: 'trophy', label: 'Results', title: p.results.label, body: <><div className="st-stats">{p.results.items.map((r) => <div key={r.label}><b>{r.value}</b><span>{r.label}</span><small>{r.sub}</small></div>)}</div><p className="st-note">{p.results.disclaimer}</p><p className="small muted">{p.results.external}</p></> })
    out.push({ key: 'team', obj: 'armchair', label: 'The team', title: `Team ${p.team}`, body: <><p>{p.teamNote} Smart India Hackathon 2026, idea ID {p.ideaId}: “{p.psTitle}”.</p>{p.contribution && <p>{p.contribution}</p>}</> })
  } else {
    out.push({ key: 'how', obj: 'desk', label: 'How it works', title: 'How it works', body: <>{p.solution && <p>{p.solution}</p>}{p.highlights?.length > 0 && <Ticks items={p.highlights} />}</> })
    if (p.achievement) out.push({ key: 'award', obj: 'trophy', label: 'Recognition', title: 'Recognition', body: <p className="st-big">{p.achievement}</p> })
    if (p.contribution) out.push({ key: 'role', obj: 'armchair', label: 'My role', title: 'My contribution', body: <p>{p.contribution}</p> })
  }
  const shots = p.screens?.length ? p.screens : p.image ? [{ file: p.image, caption: `${p.name} screenshot` }] : []
  const Viz = VIZ[p.visual]
  out.push(shots.length
    ? { key: 'screens', obj: 'frames', label: 'Screens', title: 'Screens', body: <Gallery files={shots} /> }
    : { key: 'try', obj: 'frames', label: 'Try it', title: 'Try it', wide: true, body: Viz ? <Viz accent={p.accent} pipeline={p.pipeline} roles={p.roles} image={p.image} steps={p.architecture} /> : null })
  if (shots.length && Viz && p.visual !== 'oracle') out.push({ key: 'try', obj: 'kiosk', label: 'Try it', title: 'Try it', wide: true, body: <Viz accent={p.accent} pipeline={p.pipeline} roles={p.roles} image={p.image} steps={p.architecture} /> })
  out.push({ key: 'stack', obj: 'shelf', label: 'Tech stack', title: 'Tech stack', body: <Chips items={p.stack} /> })
  out.push({ key: 'code', obj: 'chest', label: 'Code & demo', title: 'Code & demo', body: <><p className="small muted">Status · {p.status}</p><Links repo={p.repo} demo={p.demo} extra={p.extraLinks} demoLabel={p.demo?.includes('onrender') ? 'Live demo (wakes in ~30 s)' : undefined} /></> })
  return out
}

export function stationsFor(id, c) {
  const p = c.projects.find((x) => x.id === id)
  if (p) return projectStations(p)
  const prof = c.profile
  switch (id) {
    case 'securapay': {
      const sp = c.securapay
      return [
        { key: 'problem', obj: 'board', label: 'The problem', title: 'The problem', body: <p>{sp.problem}</p> },
        { key: 'engine', obj: 'desk', label: 'Safety Engine', title: 'The AI Safety Engine', body: <><p>{sp.solution}</p>{sp.scoring && <div className="st-bands">{sp.scoring.map((b, i) => <div key={b.band} className={`b${i}`}><b>{b.range}</b><span>{b.band}</span><small>{b.action}</small></div>)}</div>}</> },
        { key: 'try', obj: 'kiosk', label: 'Try a payment', title: 'Follow a payment', wide: true, body: <div className="sp-mini"><FlowDemo flow={sp.flow} /></div> },
        { key: 'modules', obj: 'shelf', label: 'Five modules', title: 'Features and where each stands', body: <div className="st-feats">{sp.features.map((f) => <div key={f.id}><span className={`pill st-${f.status}`}>{STATUS[f.status]}</span><b>{f.title}</b><p>{f.description}</p></div>)}</div> },
        { key: 'screens', obj: 'frames', label: 'Screens', title: 'SecuraPay 2.0 screens', wide: true, body: <><Gallery files={sp.screens.slice(0, 6)} /><p className="small muted">{sp.screensNote}</p></> },
        { key: 'tested', obj: 'trophy', label: 'Built & tested', title: 'Built and tested', body: <><p>{sp.testing}</p><ul className="st-road">{sp.roadmap.map((r) => <li key={r.label} className={r.state}><i />{r.label}</li>)}</ul></> },
        { key: 'code', obj: 'chest', label: 'Code & links', title: 'Code & links', body: <><p className="small muted">{sp.statusNote}</p><p>{sp.role}</p><Links repo={sp.repo} demo={sp.demo} extra={sp.extraLinks} demoLabel="Live app" /></> },
      ]
    }
    case 'home': return [
      { key: 'me', obj: 'frames', label: 'That\u2019s me', title: prof.name, body: <div className="st-me">{asset(prof.photo) && <img src={asset(prof.photo)} alt={prof.name} />}<div><p className="st-big">{prof.headline}</p><p>{prof.intro}</p></div></div> },
      { key: 'about', obj: 'desk', label: 'About me', title: 'About me', body: <>{prof.about.map((t) => <p key={t}>{t}</p>)}</> },
      { key: 'edu', obj: 'shelf', label: 'Education', title: 'Education', body: <><p className="st-big">{prof.education.degree}</p><p>{prof.education.college}, {prof.education.location} · {prof.education.started ? `${prof.education.started} \u2013 ` : ''}{prof.education.graduationYear} · now in {prof.education.currentSemester}</p><Ticks items={c.achievements.filter((a) => a.type === 'academic').map((a) => `${a.title}${a.date ? ` (${a.date})` : ''}`)} /></> },
      { key: 'likes', obj: 'armchair', label: 'What I love', title: 'What I\u2019m into', body: <Chips items={prof.interests} /> },
      { key: 'hello', obj: 'mailbox', label: 'Say hello', title: 'Say hello', body: <><p>{prof.availability}</p><div className="row" style={{ gap: 8 }}><LinkBtn href={c.links.email && `mailto:${c.links.email}`} variant="btn-primary" size="btn-sm">{c.links.email}</LinkBtn><LinkBtn href={c.links.linkedin} size="btn-sm">LinkedIn</LinkBtn><LinkBtn href={c.links.resume} size="btn-sm">Resume</LinkBtn></div></> },
    ]
    case 'skills': return c.skills.map((g, i) => ({ key: g.id, obj: ['shelf', 'desk', 'board', 'kiosk', 'shelf', 'chest'][i % 6], label: g.title, title: g.title, body: <><p className="small muted">{g.blurb}</p><Chips items={g.items} /></> }))
    case 'experience': return c.experience.flatMap((e) => [
      { key: 'role', obj: 'desk', label: e.company, title: `${e.role} · ${e.company}`, body: <><p className="small muted">{e.period}</p><Ticks items={e.points} /></> },
      { key: 'tools', obj: 'shelf', label: 'Tools I used', title: 'Tools I used', body: <Chips items={e.tags} /> },
    ]).concat([{ key: 'college', obj: 'board', label: 'Studying', title: prof.education.college, body: <p>{prof.education.degree}, {prof.education.currentSemester}, graduating {prof.education.graduationYear}.</p> }])
    case 'icpc': return [
      { key: 'q', obj: 'trophy', label: 'Qualified', title: `${c.icpc.title}, ${c.icpc.site}`, body: <><p className="st-big">{c.icpc.label}</p><p>{c.icpc.description}</p></> },
      { key: 'what', obj: 'board', label: 'What is ICPC', title: 'The contest', body: <p>The International Collegiate Programming Contest: teams solve algorithmic problems against the clock. Asia West is the regional round; I qualified for the {c.icpc.site} site.</p> },
      { key: 'cp', obj: 'desk', label: 'How I train', title: 'How I train', body: <><Chips items={c.competitive.topics} /><p className="small muted" style={{ marginTop: 10 }}>More on the Competitive programming island.</p></> },
    ]
    case 'cp': return [
      { key: 'topics', obj: 'board', label: 'Topics', title: 'Topics I practise', body: <Chips items={c.competitive.topics} /> },
      { key: 'stats', obj: 'trophy', label: 'Ratings', title: 'Ratings & practice', body: <><div className="st-stats">{c.competitive.platforms.filter((x) => x.stat).map((x) => <div key={x.name}><b>{x.stat}</b><span>{x.name}</span><small>{x.statLabel}</small></div>)}</div><p className="small muted">{c.competitive.statsNote}</p></> },
      { key: 'repos', obj: 'shelf', label: 'Practice code', title: 'Practice code', body: <div className="row" style={{ gap: 8 }}>{c.competitive.platforms.filter((x) => x.url).map((x) => <LinkBtn key={x.name} href={x.url} icon={<GitHubIcon size={15} />} size="btn-sm">{x.name}</LinkBtn>)}</div> },
    ]
    case 'achievements': return c.achievements.slice(0, 7).map((a, i) => ({ key: `a${i}`, obj: i === 0 ? 'trophy' : ['trophy', 'board', 'shelf', 'desk', 'armchair', 'chest'][i % 6], label: a.title.split('\u2014')[0].trim().slice(0, 28), title: a.title, body: <><p>{a.detail}</p>{a.date && <p className="small muted">{a.date}</p>}</> }))
    case 'leadership': return c.achievements.filter((a) => a.type === 'leadership').map((a, i) => ({ key: `l${i}`, obj: ['trophy', 'board', 'desk'][i % 3], label: a.title.split('\u2014')[0].trim(), title: a.title, body: <><p>{a.detail}</p>{a.date && <p className="small muted">{a.date}</p>}</> }))
    case 'open-source': {
      const prs = c.openSource.prs || []
      const merged = prs.filter((x) => x.state === 'Merged'), open = prs.filter((x) => x.state !== 'Merged')
      const feat = prs.find((x) => x.featured)
      return [
        ...(feat?.screenshot ? [{ key: 'shot', obj: 'frames', label: `PR #${feat.number}`, title: feat.title, wide: true, body: <><Gallery files={[{ file: feat.screenshot, caption: `Merged by ${feat.mergedBy} · ${feat.date}` }]} /><p>{feat.summary}</p><LinkBtn href={feat.url} size="btn-sm">View on GitHub</LinkBtn></> }] : []),
        { key: 'merged', obj: 'desk', label: `${merged.length} merged`, title: `${merged.length} merged pull requests`, body: <div className="st-prs">{merged.map((x) => <a key={x.number} href={x.url} target="_blank" rel="noopener noreferrer"><span className="pr-state m">Merged</span><b>#{x.number} {x.title}</b><small>{x.summary}</small></a>)}</div> },
        { key: 'review', obj: 'board', label: `${open.length} in review`, title: 'In review', body: <div className="st-prs">{open.map((x) => <a key={x.number} href={x.url} target="_blank" rel="noopener noreferrer"><span className="pr-state o">In review</span><b>#{x.number} {x.title}</b></a>)}</div> },
        { key: 'all', obj: 'chest', label: 'All my PRs', title: 'All my SymPy pull requests', body: <><p>{c.openSource.summary}</p><LinkBtn href={c.openSource.repo} icon={<GitHubIcon size={15} />} variant="btn-primary" size="btn-sm">Open on GitHub</LinkBtn></> },
      ]
    }
    case 'research': {
      const r = c.research
      return [
        { key: 'dims', obj: 'board', label: 'What I evaluate', title: 'What I evaluate', body: <><p>{r.description}</p><Chips items={r.dimensions} /></> },
        { key: 'method', obj: 'desk', label: 'Method', title: 'How I run it', body: <div className="st-feats">{r.methodology.map((m) => <div key={m.step}><b>{m.step}</b><p>{m.detail}</p></div>)}</div> },
        { key: 'results', obj: 'trophy', label: 'Results', title: 'Results so far', body: <><div className="st-stats">{r.results.map((x) => <div key={x.label}><b>{x.value}</b><span>{x.label}</span><small>{x.sub}</small></div>)}</div><p className="st-note">{r.disclaimer}</p></> },
      ]
    }
    case 'contact': return [
      { key: 'email', obj: 'mailbox', label: 'Email', title: 'Email me', body: <><p>{prof.availability}</p><LinkBtn href={c.links.email && `mailto:${c.links.email}`} variant="btn-primary" size="btn-sm">{c.links.email}</LinkBtn></> },
      { key: 'social', obj: 'desk', label: 'LinkedIn & GitHub', title: 'Find me online', body: <div className="row" style={{ gap: 8 }}><LinkBtn href={c.links.linkedin} size="btn-sm">LinkedIn</LinkBtn><LinkBtn href={c.links.github} icon={<GitHubIcon size={15} />} size="btn-sm">GitHub</LinkBtn></div> },
      { key: 'resume', obj: 'shelf', label: 'Resume', title: 'Resume', body: <LinkBtn href={c.links.resume} variant="btn-primary" size="btn-sm">Open my resume (PDF)</LinkBtn> },
    ]
    case 'more-projects': {
      const kinds = [...new Set(c.webProjects.map((w) => w.kind))]
      return kinds.map((k, i) => ({
        key: k, obj: ['shelf', 'desk', 'board', 'kiosk'][i % 4], label: `${k}s`, title: `${k}s`,
        body: <div className="st-prs">{c.webProjects.filter((w) => w.kind === k).map((w) => (
          <div key={w.name} className="st-web"><b>{w.name}</b><small>{w.stack}</small>
            <span className="row" style={{ gap: 10 }}>{w.repo && <a href={w.repo} target="_blank" rel="noopener noreferrer">Code ↗</a>}{w.demo && <a href={w.demo} target="_blank" rel="noopener noreferrer">Live ↗</a>}</span>
          </div>))}</div>,
      }))
    }
    default: return []
  }
}
