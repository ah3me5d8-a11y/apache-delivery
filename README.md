# Apache 🚀 — Delivery Rider Recruitment Website

Arabic RTL recruitment website for delivery riders in Egypt. Applicants pick their area, see pricing and weekly hourly pay, estimate earnings, and apply — the application opens WhatsApp to the configured number with the full request formatted as a message.

## Files

- `index.html` — page markup (standalone; just open it or serve the folder)
- `css/style.css` — all styles / design system
- `js/zones.js` — **centralized pricing** for all 11 areas (edit prices here only)
- `js/config.js` — Supabase config (URL + anon key; empty = demo mode, applications save locally)
- `js/app.js` — UI logic: zones, earnings calculator, form, FAQ, WhatsApp submission
- `database/schema.sql` — Supabase table + Row Level Security (run once in the SQL Editor)
- `resources/fonts/` — Cairo font files (local; no Google Fonts dependency)
- `perchance/main.pjs` — the original Perchance metadata version of this site

## Run locally

Open `index.html` in a browser, or serve the folder with any static server (e.g. `npx serve .`).

## Deploy on GitHub Pages

Push these files to a repository, then Settings → Pages → Deploy from branch (`main` / root).

## Connect Supabase (optional — store applications in a database)

1. Create a project at supabase.com
2. SQL Editor → run `database/schema.sql`
3. Put the Project URL + **anon** key into `js/config.js` (never the service_role key)

## WhatsApp applications

After submitting, the site opens WhatsApp to the configured number with the application formatted as a message. The number and format live in `buildWhatsAppApplicationUrl` in `js/app.js`.
