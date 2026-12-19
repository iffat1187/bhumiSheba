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

## Citizen authentication

Choose [সাইন ইন](http://localhost:3000/sign-in) or [সাইন আপ](http://localhost:3000/sign-up) in the homepage header or mobile menu. English versions are available at [Sign in](http://localhost:3000/en/sign-in) and [Sign up](http://localhost:3000/en/sign-up). Both options use Google. The first successful visit creates a citizen account. Cancelling returns to the same screen and language.

When signed in, choose **এজেন্ট খুলুন / Open Agent** on the homepage to return to the agent. Open **প্রোফাইল / Profile** to see your name, email, Google photo when available, and **সাইন আউট / Sign out**. On smaller screens the profile button shows an avatar. The mobile menu also provides these account options, language, theme and the demo or phone action.

Signed-in citizens go straight to the protected [বাংলা](http://localhost:3000/agent) or [English](http://localhost:3000/en/agent) voice preview. The sidebar holds the account details, sign-out, land services and public sample call. Open the menu on phones. Sign-out returns to the homepage in the selected language. The website and sample calls remain public.

### Voice Agent preview

- **Start voice** or the waveform button in chat opens the call preview with the microphone off. The transcript scrolls above a small animated orb and the call controls. A live calling agent has not been connected.
- In a new call, **নমুনা কল শুনুন / Play Bangla sample call** plays a recorded conversation. The captions and orb follow the speakers. Starting the microphone or submitting a message closes the example. Sample captions stay separate from your messages.
- **Unmute** starts browser transcription. As you speak, interim words update in place and finished phrases join the transcript. **Mute** finishes transcription. Tap the mic again if the browser stops or the one-minute limit is reached. You can also type and press Enter. **End** (×) stops audio and returns to chat with your completed turns and unsent draft, or to the welcome screen if both are empty.
- **Type** opens the chat composer. **Dictate message** starts browser speech recognition for one question in Bangla (`bn-BD`) or English (`en-US`). The browser may request microphone permission and process audio online. FERBEX does not upload or save the audio. Use localhost or HTTPS in a supported browser. If speech recognition is unavailable, type or use the keyboard’s microphone.
- Speech appears in the draft. Pause after speaking or use the checkmark to finish. The microphone stops after a minute at most. Cancel with × or Escape to restore the previous draft. Hiding the page or leaving the chat also cancels dictation. Review the text and use the arrow or Enter for a local preview. Shift+Enter inserts a new line. Messages stay in memory on this page. **New chat**, selecting a sample, switching languages or reloading clears them.
- **Samples** opens the three scripted land-service conversations from the homepage. Each links to its service guide. The preview uses `components/voice-preview.tsx` for the controls and `components/voice-agent.tsx` for navigation.

### Configure Google sign-in and PostgreSQL

1. Use a dedicated PostgreSQL database. The migration role needs permission to create tables and indexes in the database's default schema.
2. Copy the keys from [`.env.example`](.env.example) into the untracked `.env.local`, preserving existing values. Set `DATABASE_URL` to the PostgreSQL connection string. Generate a separate `BETTER_AUTH_SECRET` once with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`.
3. For the development Google web client, register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `BETTER_AUTH_URL=http://localhost:3000`. Use the same port for the browser and app.
4. Run `npm.cmd run db:migrate` before starting the server with `npm.cmd run dev`. Run the migration again after auth schema changes. It manages the user, account, session, verification and rate-limit tables. The website never runs migrations during requests.

With no active session, [get-session](http://localhost:3000/api/auth/get-session) returns `null`. The auth API returns 503 when its settings are missing. Google sign-in uses basic identity scopes. The app keeps the Google account ID and discards the provider tokens. Sign-out revokes the current FERBEX session.

For a local Google sign-in test, run `npm.cmd run build` followed by `npm.cmd run start:auth` from a terminal with outbound HTTPS access. The preview checks local PostgreSQL and connectivity to Google's token and public-key endpoints before starting on [localhost:3000](http://localhost:3000). The checks send no Google credentials. They cannot confirm a user's sign-in. If the server logs `fetch failed` with `EACCES`, check that the server process can reach `oauth2.googleapis.com` and `www.googleapis.com`. Restart with network access and choose **Continue with Google** again to begin a fresh sign-in.

For production use a separate database and Google project, fresh secrets and an HTTPS origin without a trailing slash. Register the same callback path on that origin. Keep all five settings server-side.

### Implementation references

- [Google provider configuration](https://better-auth.com/docs/authentication/google) and [Next.js integration](https://better-auth.com/docs/integrations/next) cover the redirect and request handler used by [the server configuration](lib/auth.mts) and [the auth route](app/api/auth/%5B...all%5D/route.ts).
- [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) describes browser support and audio processing. [Continuous recognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/continuous) lets [the dictation hook](components/use-dictation.ts) collect multiple phrases in a call. Chat dictation uses a single utterance.
- [The sample player](components/call-sample.tsx) matches the recorded audio to [timed captions](lib/regional-cues.json). [The call preview](components/call-preview.tsx) keeps those captions separate from the citizen's transcript.

### Local Windows PostgreSQL

For a checkout with the portable PostgreSQL tools in `.data/pgsql` and an initialized FERBEX cluster in `.data/ferbex/cluster`, the database listens on `127.0.0.1:55432`. After a restart, run the following from the project root.

```powershell
.\.data\pgsql\bin\pg_ctl.exe -D .data/ferbex/cluster -l .data/ferbex/postgres.log -w start
```

To stop this instance, run `.\.data\pgsql\bin\pg_ctl.exe -D .data/ferbex/cluster -m fast -w stop`. The `.data` directory contains private database files and is excluded from Git. Fresh clones can use any dedicated PostgreSQL instance through `DATABASE_URL`.

## Calling Agent and demo

- **Available now.** The searchable catalogue links to 18 prerendered Bangla service profiles. Choose **নামজারি**, **খতিয়ান**, or **কর** under the search box, or type a familiar term such as “পর্চা” or “খাজনা”. Choose **সব সেবা** to clear the filter. The search runs in the browser.
- **Simulated.** **কলের ডেমো দেখুন** opens **নমুনা কল**. The hero preview shows 24 questions. Swipe or use the arrow buttons, then choose **এই প্রশ্নের নমুনা দেখুন**. Questions 1–18 and 22–24 open the written sample with a matching follow-up. Questions 19–21 open the sample calls about inheritance, a khatian copy, and a dakhila. While visible, the preview slides to the next question every four seconds and loops from 24 to 1. Resting the pointer over the card keeps it playing. A swipe, drag, or arrow click gives the new question four seconds before the next slide. Keyboard focus or **বিরতি** pauses autoplay until you choose **চালান**. Reduced motion keeps navigation manual and instant. The demo reveals the question, follow-up, reply, and result in order. **ফল দেখুন** reveals the complete conversation and focuses the result heading. With reduced motion, selecting an example shows the transcript and result immediately. Each result has a checklist, next action, official destination, and a matching service profile. Checkmarks are kept separately for each example in the current page. **আবার দেখুন** clears the active example’s checkmarks. **লিখে নমুনা দেখুন** uses the shadcn/ui Input Group to show a scripted follow-up. Drafts and replies stay in the current page and clear on replay or reload.
- **Animated examples.** Three cards show how fictional inheritance, certified-copy, and tax questions lead to different service pages. Each has a short, silent Bangla clip, a Bangla transcript, and a working service link. The Bangla play button starts the self-hosted MP4 and opens the browser’s playback controls. The sample data lives in `app/journey-examples.ts`.
- **Awaiting configuration.** Telephone routing, live voice calls, live typed guidance, My Work, and FERBEX support require confirmed product routes. The landing page presents these workflows as planned and shows product examples using fictional data.
- **Official application.** The Bangla guide explains citizen review of documents, filing through the applicable government channel, and government responsibility for official decisions, copies, and payments. The SRS treats direct filing from FERBEX as a future authorized integration.

On the Bangla homepage, **কলের ডেমো দেখুন** plays the welcome recording as it opens `#demo`. A direct visit to `#demo` starts playback when the browser allows autoplay. In the demo, press **স্বাগতবার্তা বন্ধ করুন** to stop it or **স্বাগতবার্তা শুনুন** to play from the beginning. Selecting a sample question also stops the recording.

### Regional conversations

The three cards at `#regional-voices` sit between the hero and the interactive demo. **কল শুনুন** opens the selected recording in a dialog on desktop or a bottom sheet on mobile. **সংলাপ পড়ুন** shows the transcript without starting or preloading audio. Select a sentence to listen from that point. Pause, seek, skip five seconds, mute, change speed, or replay. Escape and the close button stop playback. The welcome recording and regional calls share one audio owner.

Both homepage languages keep the original Bangla and Chatgaiya dialogue. Controls and speaker labels follow the page language. These are recorded examples. The speaker indicator is active only during recorded speech. The player never asks for microphone permission.

| Card | Speech | Source clip | Sentences |
| --- | --- | --- | --- |
| `bangla-to-bangla` | Standard Bangla → Standard Bangla | 03 | 16 |
| `chatgaiya-to-chatgaiya` | Chatgaiya → Chatgaiya | 02 | 19 |
| `chatgaiya-to-bangla` | Chatgaiya → plain Bangla | 01 | 17 |

The MP3s in `public/audio/regional` use the approved Phase 01 v2 cuts, including the original greetings. The Phase 02 text and timings live in `lib/regional-cues.json`. Times are milliseconds from the beginning of each audio file, start inclusive and end exclusive. Keep the pauses between sentences. Each `public/regional/*.wave` is a decorative amplitude envelope (one unsigned byte from 0 to 100 per 20 ms of audio). The audio and text work without the waveform. Update the timings, card duration and envelope together if a recording changes.

Before publication, review the recorded land-office introduction against FERBEX’s private identity and verify the spoken document and fee information with the responsible government service.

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
