# VumiSheba citizen web

A standalone FERBEX application for exploring public land guidance in Bangladesh, talking with a private browser assistant and contacting support. The citizen project has its own accounts, SQLite database and named LiveKit worker.

## Run locally

Use Node.js 24 or later and a persistent local disk for SQLite. From this directory:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Put the generated value in `BETTER_AUTH_SECRET`. When an existing `.env.local` is present, edit it in place. Run `npm.cmd run dev` and open [localhost:3000](http://localhost:3000). The public guides, accounts, quotas and tickets work without AI credentials. Set `OPENAI_API_KEY` for typed replies. Browser voice also requires the services described in [the voice setup](voice/README.md).

## Staff and citizen walkthrough

1. Browse the guides while signed out. Open **Joint inheritance mutation**, select **Discuss with the agent**, and create a citizen account. The account opens on the selected topic.
2. Ask the agent a question by text or microphone. History lists saved conversations. Usage shows the remaining allowance and reset time. The initial allowance is ten units per UTC calendar month. An administrator can change it for everyone or for one account.
3. Open **Support tickets**, submit a question and read replies in the ticket thread.
4. To bootstrap staff access, register a separate account and copy its identifier from **Account**. From this project directory, run `node --env-file=.env.local scripts/grant-admin.mjs ACCOUNT_ID` against the same database as the web server. Use **Administration** to assign moderators, configure allowances, pause the agent and publish source notes.
5. Moderators answer tickets and propose guidance updates. Published notes appear on the source and guide pages and enter the assistant's context. Citizens can delete individual histories and request account deletion from Account.

## Build and deployment

Set `SITE_URL` and `BETTER_AUTH_URL` to the public HTTPS origin before building. Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run build`, then `npm.cmd start`. Host the Next.js process with a writable persistent volume for `WEB_DB_PATH`. Use SQLite-aware backups for the database and its write-ahead log. A separate worker runs with its own service environment. Keep all provider credentials server-side.

The public pages include metadata, canonical URLs, a social preview, a sitemap and robots rules. Account and staff routes require authentication. The app uses a reviewed guide catalogue and approved source notes as its knowledge base. Paid checkout is not configured. Allowance changes are available through staff controls.

## Component sources

The landing page adapts [Hero Section 1](https://www.shadcndesign.com/r/base-nova/hero-section-1.json) from the shadcndesign Base UI registry. The citizen composer uses the [official shadcn Input Group](https://ui.shadcn.com/docs/components/input-group).

The interface uses Tailwind CSS v4, shadcn/ui Base UI components and Lucide icons. The email forms adapt the [shadcn authentication blocks](https://ui.shadcn.com/blocks). The voice indicator adapts the CSS-only Tailwind Minimal Orb from [VoiceOrbs](https://github.com/amunozdev/voiceorbs) with separate desktop and mobile colors. Its license is included in `licenses/`. Hind Siliguri is served locally with its OFL license in `public/fonts/`.
