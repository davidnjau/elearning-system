import { describe, expect, it } from "vitest";

import { detectIntent } from "./intent.js";

describe("detectIntent", () => {
  it("classifies a browse request", () => {
    expect(detectIntent("what courses do you have?")).toEqual({ kind: "browse" });
    expect(detectIntent("catalogue")).toEqual({ kind: "browse" });
  });

  it("classifies a progress request", () => {
    expect(detectIntent("what's my progress?")).toEqual({ kind: "progress" });
    expect(detectIntent("how am I doing")).toEqual({ kind: "progress" });
  });

  it("classifies a menu/help/back request", () => {
    expect(detectIntent("menu")).toEqual({ kind: "menu" });
    expect(detectIntent("help")).toEqual({ kind: "menu" });
    expect(detectIntent("back")).toEqual({ kind: "menu" });
  });

  it("classifies STOP/START as opt-out/opt-in, case-insensitively", () => {
    expect(detectIntent("stop")).toEqual({ kind: "optout" });
    expect(detectIntent("STOP")).toEqual({ kind: "optout" });
    expect(detectIntent("start")).toEqual({ kind: "optin" });
  });

  it("classifies an explicit enrol verb with a course reference", () => {
    expect(detectIntent("enrol 2")).toEqual({ kind: "enrol", courseRef: "2" });
    expect(detectIntent("enroll climate-smart-farming")).toEqual({
      kind: "enrol",
      courseRef: "climate-smart-farming",
    });
    expect(detectIntent("sign me up")).toEqual({ kind: "enrol", courseRef: "" });
  });

  it("classifies a #N reference as enrol", () => {
    expect(detectIntent("#3")).toEqual({ kind: "enrol", courseRef: "3" });
  });

  it("classifies a bare number as enrol (caller resolves it against the last-shown list)", () => {
    expect(detectIntent("3")).toEqual({ kind: "enrol", courseRef: "3" });
  });

  it("returns none for unrecognized text", () => {
    expect(detectIntent("hello there")).toEqual({ kind: "none" });
  });

  it("returns none for empty/whitespace-only text", () => {
    expect(detectIntent("")).toEqual({ kind: "none" });
    expect(detectIntent("   ")).toEqual({ kind: "none" });
  });
});
