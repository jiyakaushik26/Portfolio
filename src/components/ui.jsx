import { motion } from 'framer-motion'
import { ArrowUpRight, Play, BookOpen, Globe, FileText } from 'lucide-react'
import { useReducedMotion, useTilt } from '../hooks/useMedia'

export const GitHubIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)
export const LinkedInIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
)

const isExternal = (href) => /^https?:/.test(href)

/* Renders nothing when href is empty, so no dead buttons ever ship */
export function LinkBtn({ href, children, icon, variant = '', size = '', title }) {
  if (!href) return null
  const ext = isExternal(href)
  return (
    <a
      className={`btn ${variant} ${size}`}
      href={href}
      title={title}
      {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {icon}
      {children}
      {ext && <ArrowUpRight size={15} aria-hidden="true" />}
    </a>
  )
}

export function ProjectLinks({ repo, demo, extra = [], repoLabel = 'View source code', demoLabel = 'Live demo' }) {
  const iconFor = (label) => (/video/i.test(label) ? <Play size={16} /> : /notebook|colab/i.test(label) ? <BookOpen size={16} /> : /web/i.test(label) ? <Globe size={16} /> : <FileText size={16} />)
  return (
    <div className="row p-links">
      <LinkBtn href={repo} icon={<GitHubIcon size={17} />} variant="btn-primary">{repoLabel}</LinkBtn>
      <LinkBtn href={demo} icon={<Globe size={16} />}>{demoLabel}</LinkBtn>
      {extra.map((x) => (
        <LinkBtn key={x.url} href={x.url} icon={iconFor(x.label)} size="btn-sm">{x.label}</LinkBtn>
      ))}
    </div>
  )
}

export function Reveal({ children, delay = 0, y = 26, className = '', as = 'div', style }) {
  const reduced = useReducedMotion()
  const M = motion[as] || motion.div
  if (reduced) { const T = as; return <T className={className} style={style}>{children}</T> }
  return (
    <M
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </M>
  )
}

export function Tilt({ children, className = '', max = 7, style }) {
  const ref = useTilt(max)
  return <div ref={ref} className={`tilt-card ${className}`} style={style}>{children}</div>
}

export function SectionHead({ kicker, title, lede, id }) {
  return (
    <div className="sec-head">
      <Reveal>
        {kicker && <div className="kicker">{kicker}</div>}
        <h2 className="h-section" id={id}>{title}</h2>
      </Reveal>
      {lede && <Reveal delay={0.1}><p className="lede">{lede}</p></Reveal>}
    </div>
  )
}

export const STATUS = {
  implemented: 'Implemented',
  prototype: 'In prototype',
  development: 'Under development',
  concept: 'Future concept',
}
