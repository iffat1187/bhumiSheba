# FERBEX

FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্মের বাংলা ল্যান্ডিং পেজ। The homepage introduces the FERBEX Calling Agent, lists 18 land-service profiles, and directs citizens to the relevant government channel for official filings, decisions, certified copies, and payments.

## Run locally on Windows

Use Node.js 24 or newer.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000). On macOS or Linux, use `npm` in place of `npm.cmd`. The default preview requires no environment variables.

## Calling Agent and demo

- **Available now.** The catalogue links to 18 prerendered Bangla service profiles with clearly labelled government destinations.
- **Simulated.** **কলের ডেমো দেখুন** opens **নমুনা কল**, a fictional inheritance conversation with a sample checklist, next action, and official destination. The replay control resets the demo. **লিখে নমুনা দেখুন** uses the shadcn/ui Input Group to show a scripted follow-up. Drafts and replies stay in the current page and clear on reset or reload.
- **Awaiting configuration.** Telephone routing, browser microphone, live typed guidance, My Work, and FERBEX support require confirmed product routes. The landing page presents these workflows as planned and shows product examples using fictional data.

### Enable the approved phone CTA

After FERBEX approves the public number and confirms that calling it reaches the Bangla Calling Agent, add the following to the untracked `.env.local` or to the production build environment. Supply the approved E.164 number with its leading `+`, followed by digits only.

```dotenv
FERBEX_CALLING_NUMBER=
FERBEX_CALLING_ENABLED=true
```

Both the enable flag and a valid number are required for **ফোন করুন**. Otherwise the primary action is **কলের ডেমো দেখুন**. The phone link hands off to the visitor’s dialler and the hero displays a copyable number. Set the variables before the production build, then rebuild and redeploy for changes to appear. Verify the actual route from a phone before enabling it publicly.

## Verify

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd exec -- tsc --noEmit --incremental false
git diff --check
git diff --cached --check
git diff --check main...HEAD
```

The production build prerenders the homepage and service profiles. Check the page at 360, 768, and 1440 pixels with keyboard and pointer input. Exercise the demo and mobile menu, follow the catalogue links, and verify both CTA states. See [AGENTS.md](AGENTS.md) for the branch workflow and the [FERBEX landing page plan](docs/FERBEX%20Landing%20Page%20Plan.md) for scope, SRS traceability, and launch details.
