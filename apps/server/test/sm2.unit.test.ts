import { describe, it, expect } from "vitest";
import { nextSM2 } from "../src/utils/sm2.js";
import { advanceSm2 } from "../src/services/sm2Service.js";

describe("SM-2 helper", () => {
  it("handles first successful reviews", () => {
    const s1 = nextSM2({ repetition: 0, interval: 0, efactor: 2.5 }, "good");
    expect(s1.repetition).toBe(1);
    expect(s1.interval).toBe(1);
    const s2 = nextSM2(s1, "good");
    expect(s2.repetition).toBe(2);
    expect(s2.interval).toBe(6);
  });
  it("resets on lapse", () => {
    const s = nextSM2({ repetition: 3, interval: 10, efactor: 2.5 }, "again");
    expect(s.repetition).toBe(0);
    expect(s.interval).toBe(1);
  });

  it("uses the same 0–5 quality scale as review submissions", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const first = advanceSm2({ reps: 0, interval: 0, ease: 2.5, due: now }, 4, now);
    const second = advanceSm2(first, 5, now);
    const lapse = advanceSm2(second, 2, now);

    expect(first.interval).toBe(1);
    expect(second.interval).toBe(6);
    expect(lapse.reps).toBe(0);
    expect(lapse.interval).toBe(1);
  });
});
