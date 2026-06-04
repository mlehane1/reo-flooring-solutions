# R.E.O. Flooring Solutions — Website Prototype

A clickable, **zero-build** prototype of a new website for [R.E.O. Flooring
Solutions](https://www.reoflooringsolutions.com/) (Charlotte Metro flooring
sales + installation). It demonstrates the three differentiators the client
asked for, on top of a full responsive marketing site and a Mohawk-style
product catalog.

> **Status:** front-end prototype, mock data, no backend. Open `index.html`
> in any modern browser — nothing to install, works offline (web fonts aside).

---

## The three differentiators

1. **Shop / product view** — a filterable catalog (category, brand, color
   family, look, performance, price, search, sort) modeled on the Mohawk shop
   experience, with a slide-in product detail drawer (colors, specs, CTAs).
2. **"See it in your room" visualizer** — pick a demo room *or upload your own
   photo*, drag the four floor corners, and the selected product's texture is
   warped into the floor with real perspective + the room's own shadows
   composited on top. Swap colors and products live. *(Custom WebGL/canvas
   build, per the client's choice over a third-party tool.)*
3. **"Measure my room" tool** — sketch the room on a scaled grid, or trace it
   from a photo after setting a known reference length. Returns square footage,
   +10% waste, perimeter (trim), and an estimated material cost that pre-fills
   the quote. *(Lead-quality estimate, not a contract measurement.)*

Plus a **Quality Lab** — interactive teaching panels with live cross-section
visualizations showing how **carpet face weight**, **pad thickness/density**,
and **vinyl wear layer** change durability, foot comfort, noise reduction and
moisture resistance.

---

## Run it

Just open `index.html`. To share a live link, drag this folder onto
[Netlify Drop](https://app.netlify.com/drop) or use the deploy below.

## Project structure

| File | Purpose |
|------|---------|
| `index.html`   | All views (home, shop, lab, services, about, contact) + modal hosts |
| `styles.css`   | Design system — warm editorial theme retheme'd to R.E.O. brand blue/green |
| `data.js`      | Mock catalog: 9 vendors, 5 categories, **23 products** with realistic specs |
| `textures.js`  | Procedural material textures (wood / carpet / tile / vinyl) — no image files |
| `visualizer.js`| "See it in your room" — perspective texture warp + procedural demo rooms |
| `measure.js`   | "Measure my room" — sketch/photo → square footage + material estimate |
| `education.js` | Quality Lab — animated carpet/pad/vinyl cross-sections + metrics |
| `app.js`       | Routing, catalog, filters, product drawer, quote flow |
| `images/`      | R.E.O. logo + real vendor logos (Mohawk, Mullican, Bruce, Armstrong, Dream Weaver, Dixie, IVC) |

## Brand

- Primary **blue `#1E5AA8`** and secondary **green `#6FA63C`** pulled from the
  R.E.O. logo (`images/image.png`).
- Type: **Fraunces** (display) + **Hanken Grotesk** (body).

## What's mock vs. real

- **Real:** R.E.O. logo, 7 vendor logos, contact info, services, the three
  interactive tools, all filtering/sort/search, the quote flow UI.
- **Mock / placeholder:** product *photography* is procedurally generated
  (so it works with no assets); pricing is representative; the quote form and
  "add/remove products" are front-end only.

## Assets still worth grabbing (optional, to enrich the prototype)

- **Karastan** and **Pergo** logos (the other 7 vendor logos are already in).
- A handful of **real product swatch/room photos** per category — these would
  replace the procedural textures on cards and in the visualizer for extra
  realism. Not required; the prototype is complete without them.

## Production roadmap (next phase, when ready)

- **CMS / real-time admin:** Supabase (Postgres + Storage + Auth) behind a
  custom admin dashboard so R.E.O. can add/retire vendors & products with no
  developer — the catalog reads straight from it. *(Stack TBD — Supabase
  recommended; WordPress/headless are alternatives.)*
- **Visualizer:** harden the custom build (auto floor detection, live AR on
  capable phones); Roomvo remains a fast fallback (free to Mohawk dealers).
- **AI measuring (phase 2):** photo/LiDAR estimate via Hosta A.I. or Apple
  RoomPlan to pre-fill quotes.
- Email/CRM routing for quote requests, analytics, SEO.

---

*Built by doITbetter labs.*
