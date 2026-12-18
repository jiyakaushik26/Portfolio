import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, DoorOpen } from 'lucide-react'
import { GitHubIcon, LinkBtn } from '../components/ui'
import { asset } from '../data/ContentContext'
import { About, Skills } from '../sections/About'
import { SihFeature, Showcase, WebGallery } from '../sections/Work'
import SecuraPay from '../sections/SecuraPay'
import { Achievements, Competitive, Contact, Experience, Footer, ICPC, OpenSource, Research } from '../sections/More'

/* The full write-up for each island — the same detailed sections as before, one island per page */
function Body({ id, c }) {
  const proj = c.projects.find((p) => p.id === id)
  if (proj) return <div className="wrap page-project">{proj.id === 'sih' ? <SihFeature p={proj} /> : <Showcase p={proj} />}</div>
  switch (id) {
    case 'home': return <About c={c} />
    case 'skills': return <Skills c={c} />
    case 'cp': return <Competitive c={c} />
    case 'leadership': return <Achievements c={{ ...c, achievements: c.achievements.filter((a) => a.type === 'leadership') }} />
    case 'securapay': return <SecuraPay sp={c.securapay} />
    case 'more-projects': return <div className="wrap page-project"><WebGallery items={c.webProjects} /></div>
    case 'experience': return <Experience c={c} />
    case 'achievements': return <Achievements c={c} />
    case 'icpc': return <ICPC c={c} />
    case 'open-source': return <OpenSource c={c} />
    case 'research': return <Research c={c} />
    case 'contact': return <><Contact c={c} /><Footer c={c} /></>
    default: return null
  }
}

function PageHero({ island, index, onInside }) {
  const photo = island.home && asset(island.photo)
  return (
    <header className="page-hero" style={{ '--g': island.groundColor, '--r': island.roof || '#e8553a' }}>
      <div className="wrap ph-in">
        <div className="ph-copy">
          <div className="ph-kicker"><span className="num">{String(index + 1).padStart(2, '0')}</span>{island.group} · {island.sign} island</div>
          <h1>{island.title}</h1>
          <p className="ph-line">{island.line}</p>
          {island.stat?.[0] && <div className="ph-stat"><b>{island.stat[0]}</b>{island.stat[1] && <span>{island.stat[1]}</span>}</div>}
          <div className="row" style={{ gap: 10, marginTop: 22 }}>
            {onInside && <button className="cbtn dark" onClick={onInside}><DoorOpen size={16} /> Step inside</button>}
            <LinkBtn href={island.repo} icon={<GitHubIcon size={15} />} variant="cbtn">Source code</LinkBtn>
            <LinkBtn href={island.demo} variant="cbtn">{island.demoLabel || 'Live demo'}</LinkBtn>
          </div>
        </div>
        <div className="ph-art" aria-hidden="true">
          <div className="ph-isle">{photo ? <img src={photo} alt="" /> : <span className="ph-roof" />}</div>
        </div>
      </div>
    </header>
  )
}

export default function IslandPage({ island, next, prev, c, onClose, onGo, scrollTo, iris, index = 0, onInside }) {
  const box = useRef()
  useEffect(() => { box.current?.scrollTo(0, 0); box.current?.focus({ preventScroll: true }) }, [island.id])
  useEffect(() => {
    if (!scrollTo) return
    const el = box.current?.querySelector(`#${CSS.escape(scrollTo)}`)
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }, [scrollTo, island.id])

  return (
    <div className={`page ${iris ? 'iris' : ''}`} role="dialog" aria-modal="true" aria-label={island.title} ref={box} tabIndex={-1}>
      <header className="page-bar">
        <button className="pbtn" onClick={onClose}><ArrowLeft size={16} /> <span>Back<span className="hide-sm"> to the sea</span></span></button>
        <div className="page-where"><span className="glyph" style={{ '--g': island.groundColor }} />{island.sign}</div>
        <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
          {prev && <button className="pbtn ghost hide-sm" onClick={() => onGo(prev.id)} aria-label={`Previous island: ${prev.sign}`}><ArrowLeft size={15} /></button>}
          {next && <button className="pbtn" onClick={() => onGo(next.id)} aria-label={`Next island: ${next.sign}`}><span className="hide-sm">Next: {next.sign}</span><span className="show-sm">Next</span> <ArrowRight size={15} /></button>}
        </div>
      </header>
      <PageHero island={island} index={index} onInside={onInside} />
      <div className="page-body"><Body id={island.id} c={c} /></div>
      {next && (
        <div className="page-next wrap">
          <button onClick={() => onGo(next.id)}>
            <span className="small muted">Next island</span>
            <b>{next.title}</b>
            <ArrowRight size={22} />
          </button>
        </div>
      )}
    </div>
  )
}
