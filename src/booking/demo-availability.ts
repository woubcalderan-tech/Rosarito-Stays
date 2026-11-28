import { monthStart } from "./calendar-date.ts";
import type { AvailabilityService } from "./reservation.ts";

// Day-of-month patterns repeat, so future months remain populated without changing existing dates.
export function createDemoAvailability(
  patterns: Readonly<Record<string, readonly number[]>>,
): AvailabilityService {
  return {
    firstUnavailableNight(suiteId, checkIn, checkOut) {
      const blockedDays = patterns[suiteId];
      if (!blockedDays?.length || checkOut <= checkIn) return undefined;
      for (
        let month = monthStart(checkIn);
        month < checkOut;
        month = monthStart(month, 1)
      ) {
        const next = monthStart(month, 1);
        const blocked = blockedDays
          .map((day) => month + day - 1)
          .filter((day) => day >= checkIn && day < checkOut && day < next);
        if (blocked.length) return Math.min(...blocked);
      }
    },
  };
}
