import { describe, expect, it } from "vitest";
import { checkCallback } from "./check";

const form = (o: Record<string, string>) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.set(k, v)); return f; };

describe("Call me back form", () => {
  it("needs a name and a phone number with enough digits", () => {
    expect(checkCallback(form({ name: "A", phone: "+44 7000 000000" }))).toMatchObject({ field: "name" });
    expect(checkCallback(form({ name: "Sample Guest", phone: "123" }))).toMatchObject({ field: "phone" });
    expect(checkCallback(form({ name: "Sample Guest", phone: "call me" }))).toMatchObject({ field: "phone" });
  });
  it("keeps the best time, or none", () => {
    expect(checkCallback(form({ name: "Sample Guest", phone: "+44 7000 000000", time: " after 6pm " }))).toEqual({ name: "Sample Guest", phone: "+44 7000 000000", bestTime: "after 6pm" });
    expect(checkCallback(form({ name: "Sample Guest", phone: "+44 7000 000000" }))).toMatchObject({ bestTime: null });
  });
  it("puts each answer on one line (the name goes into an email subject)", () => {
    expect(checkCallback(form({ name: "Sample\r\nBcc: x@example.com", phone: "+44 7000 000000" }))).toMatchObject({ name: "Sample Bcc: x@example.com" });
  });
});
