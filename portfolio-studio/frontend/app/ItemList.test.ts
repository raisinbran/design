import { describe, expect, it } from "vitest";
import { newId, shiftTarget } from "./ItemList";

describe("newId", () => {
  // Ids become page anchors, so two items with the same title must still get different ones.
  it("gives a repeated title a distinct id", () => {
    const first = newId("Clip It", []);

    const second = newId("Clip It", [first]);

    expect(first).toBe("collapseClipIt");
    expect(second).toBe("collapseClipIt-2");
  });
});

describe("shiftTarget", () => {
  it("moves the selected row one place and stops at either end", () => {
    expect(shiftTarget(1, 3, -1)).toBe(0);
    expect(shiftTarget(1, 3, 1)).toBe(2);
    expect(shiftTarget(0, 3, -1)).toBeNull();
    expect(shiftTarget(2, 3, 1)).toBeNull();
  });

  it("moves nothing when no row is selected", () => {
    expect(shiftTarget(-1, 3, 1)).toBeNull();
  });
});
