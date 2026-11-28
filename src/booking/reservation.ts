import { dateKey, dateNumber, displayDate } from "./calendar-date.ts";

export interface AvailabilityService {
  firstUnavailableNight(
    suiteId: string,
    checkIn: number,
    checkOut: number,
  ): number | undefined;
}

export interface PricingService {
  estimate(
    rate: { amount: number; currency: string },
    nights: number,
  ): {
    nightlyCents: number;
    subtotalCents: number;
    currency: string;
  };
}

export const accommodationPricing: PricingService = {
  estimate(rate, nights) {
    const nightlyCents = Math.round(rate.amount * 100);
    return {
      nightlyCents,
      subtotalCents: nightlyCents * nights,
      currency: rate.currency,
    };
  },
};

export interface Guests {
  adults: number;
  children: number;
}

export function readBookingQuery(
  params: URLSearchParams,
  defaultSuite: string,
) {
  const keys = ["suite", "checkIn", "checkOut", "guests", "adults", "children"];
  const invalidParameters =
    keys.some((key) => params.getAll(key).length > 1) ||
    (params.has("guests") && (params.has("adults") || params.has("children")));
  function count(key: string, fallback: number) {
    const entry = params.get(key);
    if (entry === null) return fallback;
    const value = Number(entry);
    return /^\d+$/.test(entry) && Number.isSafeInteger(value) ? value : -1;
  }
  return {
    slug: params.get("suite") ?? defaultSuite,
    checkIn: params.get("checkIn") ?? "",
    checkOut: params.get("checkOut") ?? "",
    guests: {
      adults: count("adults", count("guests", 1)),
      children: count("children", 0),
    },
    invalidParameters,
  };
}

export function guestIssue(guests: Guests, capacity: number) {
  if (
    !Number.isSafeInteger(guests.adults) ||
    guests.adults < 1 ||
    !Number.isSafeInteger(guests.children) ||
    guests.children < 0
  ) {
    return "Choose at least one adult and a valid number of children.";
  }
  if (guests.adults + guests.children > capacity)
    return (
      "This suite accommodates up to " +
      capacity +
      " guests. Adjust your group size."
    );
  return "";
}

export interface StayRules {
  earliest: string;
  latestArrival: string;
  latestDeparture: string;
  minimumNights: number;
}

export function checkStay(
  suiteId: string,
  checkIn: string,
  checkOut: string,
  rules: StayRules,
  service: AvailabilityService,
): { nights: number; issue: string } {
  const start = dateNumber(checkIn);
  const end = dateNumber(checkOut);
  const invalid = (issue: string) => ({ nights: 0, issue });
  if ((checkIn && start === undefined) || (checkOut && end === undefined))
    return invalid("Use valid calendar dates.");
  if (start === undefined)
    return invalid(checkOut ? "Choose a check-in date first." : "");
  if (checkIn < rules.earliest)
    return invalid("Choose a check-in date that is not in the past.");
  if (checkIn > rules.latestArrival)
    return invalid("Choose a check-in within the booking window.");
  if (end !== undefined && end <= start)
    return invalid("Check-out must be after check-in.");
  if (checkOut > rules.latestDeparture)
    return invalid("Choose a check-out within the booking window.");
  const blocked = service.firstUnavailableNight(
    suiteId,
    start,
    end ?? start + 1,
  );
  if (blocked !== undefined)
    return invalid(
      "The night of " +
        displayDate(dateKey(blocked)) +
        " is unavailable for this suite. Choose different dates.",
    );
  if (end === undefined) return invalid("");
  const nights = end - start;
  if (nights < rules.minimumNights)
    return invalid(
      "This stay requires at least " + rules.minimumNights + " nights.",
    );
  return { nights, issue: "" };
}
