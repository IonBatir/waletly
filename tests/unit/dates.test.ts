import { afterEach, describe, expect, it, vi } from "vitest";

import { endOfDay, startOfDay, toDateInputValue } from "@/lib/dates";
import { getGroupLabel } from "@/lib/utils";

afterEach(() => vi.useRealTimers());

describe("dates", () => {
  it("uses the local day just after midnight, when UTC is still on the day before", () => {
    const justAfterMidnight = new Date("2026-05-20T22:30:00Z"); // 00:30 in Zurich
    expect(toDateInputValue(justAfterMidnight)).toBe("2026-05-21");
  });

  it("gives the first and last moment of a local day", () => {
    expect(new Date(startOfDay("2026-05-21")).toISOString()).toBe(
      "2026-05-20T22:00:00.000Z",
    );
    expect(new Date(endOfDay("2026-05-21")).toISOString()).toBe(
      "2026-05-21T21:59:59.999Z",
    );
  });

  it("covers 23 hours on the day the clocks go forward", () => {
    const hours = (endOfDay("2026-03-29") + 1 - startOfDay("2026-03-29")) / 36e5;
    expect(hours).toBe(23);
  });

  it("labels today, yesterday and older days", () => {
    vi.useFakeTimers({ now: new Date("2026-03-01T10:00:00") });
    expect(getGroupLabel(startOfDay("2026-03-01"))).toBe("TODAY");
    expect(getGroupLabel(startOfDay("2026-02-28"))).toBe("YESTERDAY");
    expect(getGroupLabel(startOfDay("2026-02-27"))).toBe("27 FEBRUARY 2026");
  });
});
