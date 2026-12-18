/*
  Every part of the portfolio is an island. Text comes from content.json;
  this file only decides where each island sits, what it looks like and which page it opens.
  New projects added to content.json get an island automatically (on the outer ring).
*/

// Ground colours for the terraces, like a printed sea chart
export const GROUND = {
  green: '#8fc27d', pink: '#f2cad6', clay: '#dc7c56', snow: '#eef2f7', mint: '#a9dcc9', gold: '#eccf7e', lilac: '#cfc3f0',
}

const PROJECT_LOOK = {
  sih: { x: -10, z: -6, r: 2.5, ground: 'snow', building: 'lab', roof: '#2f86b8' },
  hapticguide: { x: 10, z: -6, r: 2.4, ground: 'green', building: 'workshop', roof: '#2f9c84' },
  'material-oracle': { x: -13.5, z: 4.5, r: 2.4, ground: 'clay', building: 'observatory', roof: '#e2a23a' },
  'rag-tutor': { x: 13.5, z: 4, r: 2.3, ground: 'pink', building: 'library', roof: '#7b68d6' },
  gympulse: { x: -8, z: 13.5, r: 2.1, ground: 'clay', building: 'gym', roof: '#e8553a' },
}

export const TOUR = ['home', 'securapay', 'sih', 'hapticguide', 'material-oracle', 'rag-tutor', 'gympulse', 'more-projects', 'skills', 'experience', 'icpc', 'cp', 'achievements', 'leadership', 'open-source', 'research', 'contact']

export function buildIslands(c) {
  const out = []
  const sp = c.securapay
  out.push({
    id: 'securapay', group: 'Projects', x: 0, z: -3, r: 3.4, tiers: 3, ground: 'snow', building: 'vault', roof: '#2f6bff', flag: true,
    sign: 'SecuraPay', title: sp.name, line: sp.tagline, stat: [sp.statusLabel, sp.category],
    repo: sp.repo, demo: sp.demo, demoLabel: 'Live app',
  })
  c.projects.forEach((p, i) => {
    const look = PROJECT_LOOK[p.id] || { x: Math.cos(i * 1.3) * 22, z: Math.sin(i * 1.3) * 22, r: 2, ground: 'green', building: 'house', roof: p.accent }
    out.push({
      id: p.id, group: 'Projects', tiers: 2, ...look,
      sign: p.name.replace(/\s*\(.*\)/, ''), title: p.name, line: p.summary,
      stat: p.id === 'sih' ? [`Idea ID ${p.ideaId}`, `Team ${p.team} · ${p.event}`] : [p.achievement || p.status, p.category],
      repo: p.repo, demo: p.demo,
    })
  })
  out.push({
    id: 'more-projects', group: 'Projects', x: 8.5, z: 14, r: 1.9, tiers: 1, ground: 'green', building: 'cabins', roof: '#e8553a',
    sign: 'Small builds', title: 'Smaller builds', line: `${c.webProjects.length} web projects: games, API apps and UI clones.`,
    stat: [c.webProjects.slice(0, 4).map((w) => w.name).join(' · '), 'Where I learned the web'],
  })
  const e = c.experience[0]
  out.push({
    id: 'experience', group: 'Journey', x: -5, z: -15, r: 2.2, tiers: 2, ground: 'snow', building: 'office', roof: '#1b2440',
    sign: 'Experience', title: e ? `${e.role}` : 'Experience', line: e ? `${e.company} · ${e.period}` : '',
    stat: [e?.points?.[0] || '', 'Internship'],
  })
  out.push({
    id: 'icpc', group: 'Journey', x: -17, z: -8.5, r: 2.2, tiers: 2, ground: 'green', building: 'lighthouse', roof: '#c9a24a',
    sign: 'ICPC', title: `${c.icpc.title}`, line: `Qualified for the regional round at ${c.icpc.site}.`,
    stat: [c.icpc.label, 'Competitive programming · C++'],
  })
  out.push({
    id: 'achievements', group: 'Journey', x: 6, z: -15.5, r: 2, tiers: 2, ground: 'gold', building: 'monument', roof: '#c9a24a',
    sign: 'Achievements', title: 'Milestones so far', line: c.achievements.slice(0, 3).map((a) => a.title).join(' · '),
    stat: [`${c.achievements.length} milestones`, 'Contests, hackathons, leadership'],
  })
  const prs = c.openSource?.prs || []
  const merged = prs.filter((x) => x.state === 'Merged')
  if (prs.length) out.push({
    id: 'open-source', group: 'Journey', x: 17.5, z: -9, r: 2, tiers: 2, ground: 'lilac', building: 'workshop', roof: '#8957e5',
    sign: 'Open source', title: 'Contributing to SymPy', line: c.openSource.summary,
    stat: [`${merged.length} merged · ${prs.length - merged.length} in review`, merged.map((x) => `#${x.number}`).join(' · ')], demo: c.openSource.repo, demoLabel: 'All my PRs',
  })
  const comp = c.competitive
  out.push({
    id: 'cp', group: 'Journey', x: -24, z: -1.5, r: 1.9, tiers: 2, ground: 'mint', building: 'office', roof: '#2f86b8',
    sign: 'Competitive programming', title: 'Thinking in C++', line: `Contest practice and DSA: ${comp.topics.slice(0, 5).join(', ')}.`,
    stat: [comp.platforms.filter((x) => x.stat).map((x) => `${x.name} ${x.stat}`).join(' · '), 'Stats from my resume'],
  })
  const lead = c.achievements.filter((a) => a.type === 'leadership')
  if (lead.length) out.push({
    id: 'leadership', group: 'Journey', x: 23, z: 15, r: 1.9, tiers: 2, ground: 'gold', building: 'post', roof: '#e2a23a',
    sign: 'Leadership', title: lead[0].title, line: lead[0].detail, stat: [lead.map((a) => a.title.split('—')[0].trim()).join(' · '), 'Nex-Cell · Mirai School of Technology'],
  })
  out.push({
    id: 'skills', group: 'Journey', x: -19, z: 15, r: 2.1, tiers: 2, ground: 'pink', building: 'library', roof: '#2f9c84',
    sign: 'Skills', title: 'Tools I reach for', line: c.skills.map((g) => g.title).join(' · '),
    stat: [`${c.skills.reduce((n, g) => n + g.items.length, 0)} tools across ${c.skills.length} areas`, 'Tap any skill to see where I used it'],
  })
  out.push({
    id: 'research', group: 'Journey', x: -1, z: -24, r: 2.1, tiers: 2, ground: 'mint', building: 'lab', roof: '#3a7bd5',
    sign: 'Research', title: c.research.name, line: c.research.description, stat: [c.research.results?.[0] ? `${c.research.results[0].value} ${c.research.results[0].label}` : '', c.research.label],
  })
  const p = c.profile
  out.push({
    id: 'home', group: 'Say hello', x: 0, z: 8.5, r: 2.6, tiers: 2, ground: 'green', building: 'house', roof: '#e8553a', home: true,
    sign: 'Home', title: `About ${p.firstName}`, line: p.headline, photo: p.photo,
    stat: [`${p.education.degree}`, `${p.education.college} · Class of ${p.education.graduationYear}`],
  })
  out.push({
    id: 'contact', group: 'Say hello', x: 19, z: 4, r: 1.8, tiers: 1, ground: 'pink', building: 'post', roof: '#e8553a',
    sign: 'Post office', title: 'Contact', line: p.availability, stat: [c.links.email || '', 'Email, LinkedIn, GitHub, resume'],
  })
  return out
}

/* Anchors used inside pages → the island that holds them */
export const ANCHOR_TO_ISLAND = {
  top: null, about: 'home', skills: 'skills', work: 'securapay', securapay: 'securapay', cp: 'cp', icpc: 'icpc',
  experience: 'experience', achievements: 'achievements', 'open-source': 'open-source', research: 'research',
  contact: 'contact', 'more-projects': 'more-projects',
}

export const BOAT_START = [0, 14.8]

/* Small scenery islets so the sea feels lived-in (not clickable) */
export function buildDecor(main) {
  let seed = 9
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  const grounds = ['green', 'pink', 'clay', 'snow', 'mint', 'gold', 'lilac']
  const kinds = ['house', 'cabins', 'none', 'none', 'house', 'lighthouse', 'none']
  const roofs = ['#e8553a', '#2f86b8', '#2f9c84', '#7b68d6', '#e2a23a', '#1b2440']
  const out = []
  let tries = 0
  while (out.length < 26 && tries < 600) {
    tries++
    const ang = rnd() * Math.PI * 2
    const R = 12 + rnd() * 30
    const x = Math.cos(ang) * R, z = Math.sin(ang) * R - 2
    const r = 0.6 + rnd() * 0.9
    const clear = [...main, ...out].every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r + 3.2)
    if (!clear || Math.hypot(x, z - 14.8) < 6) continue
    out.push({ id: `decor-${out.length}`, decor: true, x, z, r, tiers: r > 1.1 ? 2 : 1, ground: grounds[Math.floor(rnd() * grounds.length)], building: kinds[Math.floor(rnd() * kinds.length)], roof: roofs[Math.floor(rnd() * roofs.length)] })
  }
  return out
}
