# Underdog Kickball League Dashboard

Next.js dashboard for The Walk-On Wonders' kickball league (underdogportland.com, league 99964) — scrapes live standings and schedule data and computes strength of schedule.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- `cheerio` for parsing the league's server-rendered HTML — no headless browser needed
- No database. Every page load / API call fetches fresh from the league site (`cache: "no-store"`); use the Refresh button to pull the latest results after a game.

## Structure

- `lib/scrape/standings.ts`, `lib/scrape/schedule.ts` — HTML scrapers
- `lib/sos.ts` — strength-of-schedule calculations (avg opponent rank, opponent win %, points allowed, points allowed vs. top-6 teams)
- `app/api/{standings,schedule,sos}/route.ts` — JSON API endpoints
- `app/page.tsx` — the dashboard itself (standings + strength-of-schedule tables)

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
