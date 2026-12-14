# Portfolio — Anmol Singh Chhetri, Security Analyst

React 19 + Vite 8 single-page cybersecurity portfolio deployed on **Cloudflare Workers Static Assets** (`anmolsinghchhetri.com.np`). Built around the **Tyrian & Amber** visual system (`#081622` / `#12354E` navy base, `#F99D1B` signal amber accent, `#F4EEE0` chalk text) with a dark default, persisted light/dark toggle, self-hosted variable `.woff2` fonts, animated character ring, interactive SOC/IDS console, Talonflame boot loader, and a pure-CSS 3D rolling-cube 404 stage.

## Edit your content

Everything on the site lives in one data module:

- `src/data/portfolio.js` — identity, metrics, methodology, experience, skills, verified certifications, project case studies, and tinkering links

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
```

## Verify before deploying

`scripts/verify.mjs` runs headless Chromium checks against the Cloudflare Workers local preview (`:8787` by default), validating the static `13×13` grid, Talonflame boot sequence, dark/light theme persistence, IDS console simulator, project filters, case-study diagrams, 3D 404 cube, `375×812` mobile drawer/overflow, `_headers` security policy, HTTP `/og-image.jpg`, and SEO metadata:

```bash
npm run lint
npm run preview &               # builds dist/ and starts wrangler dev on :8787
npm run verify                  # or BASE_URL=http://127.0.0.1:4173 npm run verify
```

## Deploy to Cloudflare (Workers Static Assets)

Deploys automatically from `.github/workflows/deploy.yml` (`ubuntu-latest`: `npm ci` → `npm run lint` → `npm run build` → `npx wrangler deploy`) using `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets, or manually via:

```bash
npm run deploy
```

- Deep links like `/projects/network-ids` resolve via `not_found_handling: "single-page-application"` in `wrangler.jsonc` (do **not** add `public/_redirects`, which triggers Cloudflare API error `100324`).
- Security headers (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) ship via `public/_headers`.
