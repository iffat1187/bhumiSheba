import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useLiveAgent } from "./use-live-agent";

const sdk = vi.hoisted(() => {
  const participant = {
    identity: "citizen",
    isMicrophoneEnabled: false,
    sendText: vi.fn(),
    setMicrophoneEnabled: vi.fn(async (enabled: boolean) => {
      participant.isMicrophoneEnabled = enabled;
    }),
  };
  return {
    participant,
    connect: vi.fn(),
    disconnect: vi.fn(async () => {}),
    startAudio: vi.fn(async () => {}),
  };
});

vi.mock("livekit-client", () => ({
  Room: class {
    localParticipant = sdk.participant;
    remoteParticipants = new Map([["agent", { attributes: { "bhumi.ready": "true" } }]]);
    canPlaybackAudio = true;
    connect = sdk.connect;
    disconnect = sdk.disconnect;
    startAudio = sdk.startAudio;
    on = vi.fn();
    registerTextStreamHandler = vi.fn();
  },
  RoomEvent: {},
  Track: { Kind: { Audio: "audio" } },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  sdk.participant.isMicrophoneEnabled = false;
});

it("shares one room across text and voice and only enables the mic on request", async () => {
  const fetchToken = vi.fn(async () => Response.json({
    serverUrl: "wss://example.test", participantToken: "test-token",
  }));
  vi.stubGlobal("fetch", fetchToken);
  const { result, unmount } = renderHook(() => useLiveAgent("bn"));

  await act(async () => {
    expect(await result.current.send("জমির খতিয়ান")).toBe(true);
  });
  expect(fetchToken).toHaveBeenCalledTimes(1);
  expect(sdk.connect).toHaveBeenCalledWith("wss://example.test", "test-token");
  expect(sdk.participant.sendText).toHaveBeenCalledWith("জমির খতিয়ান", { topic: "lk.chat" });
  expect(sdk.participant.setMicrophoneEnabled).not.toHaveBeenCalled();
  expect(result.current.turns).toEqual([expect.objectContaining({ role: "citizen", text: "জমির খতিয়ান" })]);

  await act(async () => { await result.current.toggleMic(); });
  expect(sdk.participant.setMicrophoneEnabled).toHaveBeenLastCalledWith(true);
  expect(result.current.muted).toBe(false);
  expect(fetchToken).toHaveBeenCalledTimes(1);
  unmount();
  expect(sdk.disconnect).toHaveBeenCalledTimes(1);
});
