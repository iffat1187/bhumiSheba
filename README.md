# Calling Agent

A standalone Next.js marketing site featuring an interactive, simulated calling-agent conversation. The example is an appointment inquiry. It runs in the browser with sample dialogue and makes no network requests or phone calls.

## Run locally on Windows

Use Node.js 24 or newer. From the repository root, run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000) and use **Try a sample call**. Enter a reply, send it, then use the reset button. The site runs without environment variables or external services. On macOS or Linux, use `npm` in place of `npm.cmd`.

## Checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd exec -- tsc --noEmit --incremental false
```

The production build prerenders the homepage. The sample conversation is the interactive part of the page and uses the repository's shadcn/ui Input Group. See [AGENTS.md](AGENTS.md) for the review and pre-push workflow.

## Add confirmed product content

The homepage lives in `app/page.tsx`, the sample in `components/call-demo.tsx`, and the shared theme in `app/globals.css`. Use the confirmed product name, feature descriptions, and primary action once available. Keep examples labeled as simulations until there is a working integration to demonstrate.
