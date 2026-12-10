"""FERBEX citizen-only WebRTC worker, dispatched to a single signed room."""
import asyncio
import json
import os
from uuid import UUID

import httpx
from livekit import agents, api
from livekit.agents import Agent, AgentSession
from livekit.agents.llm import ChatMessage
from livekit.agents.voice.room_io import RoomOptions, TextInputOptions
from livekit.plugins import openai


async def entrypoint(ctx: agents.JobContext) -> None:
    room = ctx.room.name
    if not room.startswith("citizen-"):
        return
    session_id = str(UUID(room.removeprefix("citizen-")))
    endpoint = os.environ["CITIZEN_WEB_URL"].rstrip("/") + "/api/agent/worker"
    headers = {"Authorization": "Bearer " + os.environ["VOICE_WORKER_SECRET"]}
    async with httpx.AsyncClient(timeout=12, headers=headers) as client:
        async def notify(action: str, **fields):
            return await client.post(endpoint, json={"id": session_id, "action": action, **fields})

        identity = "participant-" + session_id
        async def send(**fields):
            await ctx.room.local_participant.publish_data(
                json.dumps(fields, ensure_ascii=False), topic="citizen-agent",
                reliable=True, destination_identities=[identity],
            )

        departed = asyncio.Event()
        ctx.room.on("participant_disconnected", lambda p: departed.set() if p.identity == identity else None)
        queue = asyncio.Queue()
        session = None
        transcript_task = None
        reserved = False
        started = False

        async def transcript():
            while (turn := await queue.get()) is not None:
                try:
                    response = await notify("turn", **turn)
                    if not response.is_success and response.status_code != 404:
                        await send(type="error", text="Conversation history is temporarily unavailable.")
                except httpx.HTTPError:
                    await send(type="error", text="Conversation history is temporarily unavailable.")
                if not departed.is_set():
                    await send(**turn)

        try:
            await ctx.connect()
            await asyncio.wait_for(ctx.wait_for_participant(identity=identity), timeout=25)
            response = await notify("start")
            if not response.is_success:
                error = response.json().get("error") if response.headers.get("content-type", "").startswith("application/json") else None
                await send(type="error", text=error or "The voice agent could not start.")
                return
            reserved = True
            if departed.is_set():
                return
            session = AgentSession(llm=openai.realtime.RealtimeModel(
                model=os.getenv("VOICE_MODEL", "gpt-realtime"),
                voice=os.getenv("VOICE_NAME", "marin"),
            ))
            session.on("close", lambda *_: departed.set())
            next_text = 0.0

            async def question(active_session, event):
                nonlocal next_text
                text = event.text.strip()
                if not event.participant or event.participant.identity != identity or not 0 < len(text) <= 2000:
                    return
                now = asyncio.get_running_loop().time()
                if now < next_text:
                    await send(type="error", text="Wait a moment before sending another question.")
                    return
                next_text = now + 2
                await active_session.interrupt()
                active_session.generate_reply(user_input=text)

            @session.on("conversation_item_added")
            def remember(event):
                item = event.item
                if isinstance(item, ChatMessage) and item.role in ("user", "assistant") and item.text_content:
                    queue.put_nowait({"role": item.role, "text": item.text_content[:2000]})

            await asyncio.wait_for(session.start(
                agent=Agent(instructions=response.json()["instructions"]), room=ctx.room, record=False,
                room_options=RoomOptions(participant_identity=identity, text_input=TextInputOptions(text_input_cb=question)),
            ), timeout=25)
            if departed.is_set():
                return
            await send(type="ready")
            transcript_task = asyncio.create_task(transcript())
            session.generate_reply(instructions="Briefly greet the citizen in Bangla and ask what land question they have.")
            started = True
            try:
                await asyncio.wait_for(departed.wait(), timeout=8 * 60)
            except TimeoutError:
                pass
        except (httpx.HTTPError, TimeoutError):
            if not departed.is_set() and (not reserved or not started):
                await send(type="error", text="The voice agent could not start. Try typing your question.")
        finally:
            try:
                if reserved and not started:
                    await notify("failed")
            finally:
                try:
                    if session:
                        await session.aclose()
                    if transcript_task:
                        queue.put_nowait(None)
                        await asyncio.wait_for(transcript_task, timeout=15)
                finally:
                    await ctx.api.room.delete_room(api.DeleteRoomRequest(room=room))


if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint, agent_name="ferbex-citizen"))
