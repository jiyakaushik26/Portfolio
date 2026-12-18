# Jiya Kaushik — Portfolio

Interactive sea-chart portfolio built with React, Vite, Three.js (React Three Fiber + Drei), Framer Motion and Tailwind CSS.

The whole site is a sea: every project and every part of the story is an island. Sail with the arrow keys / WASD (Space to boost), click the sea or an island sign, take the tour, or switch to the top-down chart. Arriving at an island shows a card; **Step inside** opens a full-window page with the complete write-up. Every island page has its own link, e.g. `/#securapay`, `/#sih`, `/#contact`. A plain list of all islands is one click away (and is shown automatically when WebGL isn't available).

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build locally
```

## Edit your content (no code needed)

Everything on the site — text, links, projects, stats, achievements — lives in **one file**:

```
src/data/content.json
```

Change it, save, and the site updates. A few rules make editing safe:

- **Empty links are hidden automatically.** Leave `"demo": ""` and no button appears, so there are never dead links. Fill it in later and the button shows up.
- **Italics in your brand statement:** wrap words in `*stars*`, e.g. `"I learn by *building*"`.
- **Screenshots:** drop an image into `src/assets/shots/` and reference it by file name, e.g. `"image": "my-screen.webp"`.
- **Feature status (SecuraPay):** use `implemented`, `prototype`, `development` or `concept`.
- **Contribution fields:** each project has `"contribution": ""`. Write what *you* did and a "My contribution" block appears.

### Live editor

Open the site with `#edit-content` at the end of the URL (e.g. `http://localhost:5173/#edit-content`).

- Pick a section, edit its JSON, press **Apply** — the page updates instantly.
- The panel lists every field that is still empty.
- Edits are a *draft* stored in your browser only. To make them permanent, press **Copy all JSON** (or **Download**) and replace `src/data/content.json`, then redeploy.

## Project structure

```
src/
  data/        content.json (all content) + ContentContext (drafts, images, missing-field check)
  world/       islands.js (which island holds what, positions, looks, tour order)
               Scene.jsx (sea shader, islands, buildings, boat, camera)
               World.jsx (intro with photo, cards, list, chart, controls)
               IslandPage.jsx (full-window page for each island)
  sections/    The full write-ups shown inside island pages (About/Skills, Work, SecuraPay, More)
  projects/    Interactive project visuals (SIH checkpoint explorer, HapticGuide, RAG pipeline…)
  components/  Nav, Loader, shared UI (buttons, reveal, tilt)
  editor/      Live content editor
  hooks/       Media queries, reduced motion, tilt, active section
  assets/shots Screenshots
  styles/      index.css (design tokens at the top)
```

## Performance & accessibility

- The 3D world is code-split and pauses while an island page is open.
- Phones and portrait tablets get a lighter scene (fewer particles, lower pixel ratio).
- `prefers-reduced-motion` disables smooth scrolling, scene motion and reveal animations.
- No WebGL → a CSS fallback orb; the site still works fully.
- Fonts are self-hosted (no Google Fonts request).

## Deploy

`base: './'` in `vite.config.js` means the build works anywhere:

- **Vercel / Netlify:** import the repo — build command `npm run build`, output `dist`.
- **GitHub Pages:** push `dist/` to a `gh-pages` branch (or use a Pages action).
# Portfolio
