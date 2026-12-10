import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { db, reserveUsage, usage } from "./store";
import {
  claimVoice,
  conversations,
  newConversation,
  removeConversation,
  saveVoiceTurn,
  turns,
} from "./conversations";

const temp = mkdtempSync(join(tmpdir(), "citizen-history-"));
beforeAll(() => {
  vi.stubEnv("WEB_DB_PATH", join(temp, "citizen.sqlite"));
  db().exec(
    "CREATE TABLE user (id TEXT PRIMARY KEY); INSERT INTO user VALUES ('citizen'), ('other')",
  );
});
afterAll(() => {
  db().close();
  vi.unstubAllEnvs();
  rmSync(temp, { recursive: true, force: true });
});

it("requires a claimed voice room and keeps its transcript private", () => {
  const id = newConversation(
    "citizen",
    "voice",
    "mutation",
    "Voice conversation",
  );
  const transcript = "নামজারির জন্য কী লাগে?";
  expect(saveVoiceTurn(id, "user", transcript)).toBe(false);
  expect(usage("citizen").used).toBe(0);
  const reservation = reserveUsage("citizen");
  expect(reservation).toBeTruthy();
  expect(claimVoice(id, reservation!)).toBe(true);
  expect(claimVoice(id, reservation!)).toBe(false);
  expect(conversations("citizen")).toEqual([]);
  expect(saveVoiceTurn(id, "user", transcript)).toBe(true);
  expect(conversations("citizen")).toMatchObject([{ id, kind: "voice" }]);
  expect(turns("other", id)).toEqual([]);
  removeConversation("other", id);
  expect(turns("citizen", id)).toEqual([{ role: "user", text: transcript }]);
  removeConversation("citizen", id);
  expect(turns("citizen", id)).toEqual([]);
  expect(saveVoiceTurn(id, "assistant", "reply")).toBe(false);
  expect(usage("citizen").used).toBe(1);
});
