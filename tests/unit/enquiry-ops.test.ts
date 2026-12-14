import { describe, expect, it } from "vitest";
import { canTransition, retentionCutoff } from "../../scripts/enquiries/ops";

describe("enquiry operations (data-model.md state transitions, R15)", () => {
  it.each([
    ["new", "in_progress", true], ["new", "closed", true], ["in_progress", "closed", true], ["closed", "in_progress", true],
    ["in_progress", "new", false], ["closed", "new", false], ["new", "new", false],
  ] as const)("%s -> %s allowed=%s", (from, to, ok) => {
    expect(canTransition(from, to)).toBe(ok);
  });
  it("retention cut-off is 24 months", () => {
    expect(retentionCutoff(new Date("2026-12-14T00:00:00Z")).toISOString()).toBe("2024-12-14T00:00:00.000Z");
  });
});
