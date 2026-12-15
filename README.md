# FERBEX

FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্মের বাংলা ল্যান্ডিং পেজ। The homepage follows a citizen from a question for the Calling Agent to finding the right service, preparing documents, and applying from home when the official channel supports online filing. It covers all 18 SRS land-service profiles.

## Run locally on Windows

Use Node.js 24 or newer.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000). On macOS or Linux, use `npm` in place of `npm.cmd`. The default preview requires no environment variables.

For the Section 01 preview, run `npm.cmd run dev -- --port 3300` and open [localhost:3300](http://localhost:3300). Choose **ডিভাইস অনুযায়ী**, **হালকা**, or **গাঢ়** in the header's **থিম** control. On phones, find it in the menu. The browser remembers the selection across pages and refreshes.

Use **BN / EN** in the header or mobile menu to switch between Bangla and English on the current page. English pages use `/en` and `/en/services/…`. The original Bangla URLs stay available. English sample videos include captions and translated transcripts.

## Calling Agent and demo

- **Available now.** The searchable catalogue links to 18 prerendered Bangla service profiles. Choose **নামজারি**, **খতিয়ান**, or **কর** under the search box, or type a familiar term such as “পর্চা” or “খাজনা”. Choose **সব সেবা** to clear the filter. The search runs in the browser.
- **Simulated.** **কলের ডেমো দেখুন** opens **নমুনা কল**. The hero preview shows 24 questions. Swipe or use the arrow buttons, then choose **এই প্রশ্নের নমুনা দেখুন**. Questions 1–18 and 22–24 open the written sample with a matching follow-up. Questions 19–21 open the sample calls about inheritance, a khatian copy, and a dakhila. While visible, the preview slides to the next question every four seconds and loops from 24 to 1. Resting the pointer over the card keeps it playing. A swipe, drag, or arrow click gives the new question four seconds before the next slide. Keyboard focus or **বিরতি** pauses autoplay until you choose **চালান**. Reduced motion keeps navigation manual and instant. The demo reveals the question, follow-up, reply, and result in order. **ফল দেখুন** reveals the complete conversation and focuses the result heading. With reduced motion, selecting an example shows the transcript and result immediately. Each result has a checklist, next action, official destination, and a matching service profile. Checkmarks are kept separately for each example in the current page. **আবার দেখুন** clears the active example’s checkmarks. **লিখে নমুনা দেখুন** uses the shadcn/ui Input Group to show a scripted follow-up. Drafts and replies stay in the current page and clear on replay or reload.
- **Animated examples.** Three cards show how fictional inheritance, certified-copy, and tax questions lead to different service pages. Each has a short, silent Bangla clip, a Bangla transcript, and a working service link. The Bangla play button starts the self-hosted MP4 and opens the browser’s playback controls. The sample data lives in `app/journey-examples.ts`.
- **Awaiting configuration.** Telephone routing, browser microphone, live typed guidance, My Work, and FERBEX support require confirmed product routes. The landing page presents these workflows as planned and shows product examples using fictional data.
- **Official application.** The Bangla guide explains citizen review of documents, filing through the applicable government channel, and government responsibility for official decisions, copies, and payments. The SRS treats direct filing from FERBEX as a future authorized integration.

On the Bangla homepage, **কলের ডেমো দেখুন** plays the welcome recording as it opens `#demo`. A direct visit to `#demo` starts playback when the browser allows autoplay. In the demo, press **স্বাগতবার্তা বন্ধ করুন** to stop it or **স্বাগতবার্তা শুনুন** to play from the beginning. Selecting a sample question also stops the recording.

The regional voice section at `#regional-voices` appears immediately after the hero, before the interactive sample call at `#demo`. Its three cards play recorded examples in Standard Bangla and Chatgaiya on both language versions of the homepage. Press **অডিও শুনুন** to play, **বিরতি দিন** to pause, and **চালিয়ে যান** to resume. Starting a different recording pauses the previous one, including the sample call's welcome audio. The web MP3s are in `public/audio/regional`, mapped in card order from the reviewed video clips 03, 02, and 01. The recordings are available for playback. Synchronized transcripts await the approved scripts.

### Enable the approved phone CTA

After FERBEX approves the public number and confirms that calling it reaches the Bangla Calling Agent, add the following to the untracked `.env.local` or to the production build environment. Supply the approved E.164 number with its leading `+`, followed by digits only.

```dotenv
FERBEX_CALLING_NUMBER=
FERBEX_CALLING_ENABLED=true
```

Both the enable flag and a valid number are required for **ফোন করুন**. Otherwise the primary action is **কলের ডেমো দেখুন**. The phone link opens the visitor’s dialler, and the hero and closing panel at `#final-call` display the same copyable number. Set the variables before the production build, then rebuild and redeploy for changes to appear. Verify the actual route from a phone before enabling it publicly.

Set `FERBEX_CONTACT_EMAIL` to the approved public contact address in the same build environment. When a valid address is configured, the footer shows it under **FERBEX-এর সঙ্গে যোগাযোগ**. The footer links to services, the FAQ, the help section, and the official Land Information Portal in either contact state.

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

The production build prerenders the homepage and service profiles. Check the page at 360, 768, and 1440 pixels with keyboard and pointer input. Exercise the demo and mobile menu, play the clips and open their transcripts, follow the catalogue links, and verify both CTA states. See [AGENTS.md](AGENTS.md) for the branch workflow and the [FERBEX landing page plan](docs/FERBEX%20Landing%20Page%20Plan.md) for scope, SRS traceability, and launch details.
