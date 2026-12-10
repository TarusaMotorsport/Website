# The Pit Lane (`/new`)

A walk-through 3D Baja pit lane: one pit per season, 2017 to 2026. It lives entirely in
`public/new/` and is served at **tarusamotorsport.com/new**. It does not touch the React site:
Vite copies `public/` into `dist/` unchanged, so `/new/` is a separate static page.

## Edit content (no coding)

| What | Where |
|---|---|
| History text, titles, results, car colour per year | `public/new/js/content.js` |
| Team members per year | `public/new/data/team.csv` (export of *Tarusa_Team_Details.xlsx*, "Team" sheet, as CSV UTF-8) |
| Year photos | `public/new/photos/<year>_<slot>.jpg` (see `public/new/photos/README.md`) |
| Member photos | `public/new/photos/team/<firstname_lastname>.jpg` |

Each pit marked `draft: true` in `content.js` shows a small orange dot in the year bar and a
"Draft content" tag, so you can see what still needs real text. Set it to `false` when done.

## How it works

- `js/scene.js` builds every 3D asset in code with Three.js (garages, buggies, desert, flags, dust).
  No model files to download, so it loads fast on phones.
- Phones get a lighter render (no shadows, lower resolution). If the frame rate is still poor the
  page switches itself to the **Lite view** (2D cards). Visitors can toggle 3D / Lite in the header.
- Links: `/new/#2024` jumps to a pit, `/new/#2024/open` opens it.

## Run locally

`npm run dev` and open http://localhost:5173/new/index.html
(or any static server inside `public/`, e.g. `npx serve public` then `/new/`).
