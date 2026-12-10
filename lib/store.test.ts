import { describe, expect, it } from "vitest";
import { canAccessTicket } from "./store";

describe("ticket access policy", () => {
  const ticket = { owner: "citizen-1" };
  it("keeps citizens on their own ticket", () => {
    expect(canAccessTicket(ticket, "citizen-1", "citizen")).toBe(true);
    expect(canAccessTicket(ticket, "citizen-2", "citizen")).toBe(false);
  });
  it("allows staff triage access", () => {
    expect(canAccessTicket(ticket, "moderator-1", "moderator")).toBe(true);
    expect(canAccessTicket(ticket, "admin-1", "admin")).toBe(true);
  });
});
