# Deploying `outsmartchad` with Namecheap + Vercel

This site compiles to pure static HTML/CSS/assets in `dist/` — zero backend required, instant global CDN delivery.

## 1. Set your exact domain TLD (if not `.com`)

Update your domain in two files:
- `src/config/site.ts` → `domain` and `url`
- `astro.config.mjs` → `site`

## 2. Deploy to Vercel (Fastest — already installed locally)

Push this directory to a GitHub repository (for example, `outsmartchad/outsmartchad-site`) and connect it in Vercel, **or** deploy directly from this folder:

```bash
npm run build
vercel --prod
```

In Vercel → Project → **Settings → Domains**, add your Namecheap domain (e.g. `outsmartchad.com` and `www.outsmartchad.com`).

## 3. Point Namecheap DNS to Vercel

Log into **Namecheap → Domain List → Manage → Advanced DNS** and set:

| Type | Host | Value | TTL |
| --- | --- | --- | --- |
| `A Record` | `@` | `76.76.21.21` | Automatic |
| `CNAME Record` | `www` | `cname.vercel-dns.com.` | Automatic |

*(Remove any default Namecheap Parking Page or URL Redirect records for `@` and `www`.)*

HTTPS/SSL provisions automatically within a few minutes.

## 4. Publishing new blog posts with exact dates

Create a new dated Markdown file in `src/content/writing/`:

```bash
npm run new-post -- "Your Essay Title" 2026-12-14 notes
```

It automatically appears on the Homepage, `/writing` year-grouped archive, `/tags/*`, `/rss.xml`, and `/llms.txt`.
