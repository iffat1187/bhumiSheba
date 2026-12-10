# Citizen voice worker

Run this worker alongside the citizen web portal. It handles browser calls in its own LiveKit rooms. A call uses one allowance unit when the worker claims the room and has an eight-minute session limit.

Set `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `OPENAI_API_KEY` and `VOICE_WORKER_SECRET` in the web and worker processes. Use a dedicated LiveKit project for this portal and a shared, randomly generated worker secret of at least 32 characters. In the worker environment, set `CITIZEN_WEB_URL` to the origin of the web portal. The browser connects directly to `LIVEKIT_URL`, so use a publicly reachable WSS endpoint and serve the portal over HTTPS for microphone access.

From the `voice` directory in a Python virtual environment, install with `python -m pip install -r requirements.txt` and run `python worker.py start`. The worker uses `VOICE_MODEL` and `VOICE_NAME` when configured. Defaults are `gpt-realtime` and `marin`. Set `TEXT_MODEL` in the web process to override `gpt-4.1-mini` for typed questions.

Sign in, click the orb, allow the microphone and ask a land guidance question. Check both sides of the Bangla transcript, mute and unmute, end the call, then open History and Usage. The portal saves transcript text to the web database.
