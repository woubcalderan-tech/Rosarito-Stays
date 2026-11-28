import type { Suite } from "../types/content.ts";
import { validateGuest } from "./guest-details.ts";
import type { CheckoutGuest } from "./guest-details.ts";
import { accommodationPricing, checkStay, guestIssue } from "./reservation.ts";
import type {
  AvailabilityService,
  Guests,
  PricingService,
  StayRules,
} from "./reservation.ts";

type SuiteForCompletion = Pick<
  Suite,
  "id" | "slug" | "name" | "maximumGuests" | "details"
>;
type Policies = Readonly<{ checkInFrom?: string; checkOutBy?: string }>;

export type DemoConfirmation = Readonly<{
  suiteSlug: string;
  suiteName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: Readonly<Guests>;
  quote: Readonly<ReturnType<PricingService["estimate"]>>;
  policyTimes: Policies;
  primaryGuest: string;
  reference: string;
  chargedCents: 0;
}>;

export function completeDemoReservation({
  suite,
  checkIn,
  checkOut,
  guests,
  guest,
  rules,
  availability,
  policyTimes,
  validParameters,
  paymentSelected,
  acknowledged,
}: {
  suite?: SuiteForCompletion;
  checkIn: string;
  checkOut: string;
  guests: Guests;
  guest: CheckoutGuest;
  rules: StayRules;
  availability: AvailabilityService;
  policyTimes?: Policies;
  validParameters: boolean;
  paymentSelected: boolean;
  acknowledged: boolean;
}):
  | { confirmation: DemoConfirmation; issue?: never }
  | { confirmation?: never; issue: string } {
  if (!paymentSelected || !acknowledged)
    return {
      issue:
        "Select simulated payment and acknowledge the demonstration to continue.",
    };
  const rate = suite?.details?.nightlyRate;
  if (!suite || !rate || !validParameters)
    return {
      issue: "Check the selected suite and stay details, then try again.",
    };

  const stay = checkStay(suite.id, checkIn, checkOut, rules, availability);
  const occupancy = guestIssue(guests, suite.maximumGuests ?? 0);
  if (!stay.nights || occupancy)
    return { issue: stay.issue || occupancy || "Choose valid stay dates." };
  if (Object.keys(validateGuest(guest)).length)
    return { issue: "Check your guest details, then try again." };

  const estimate = accommodationPricing.estimate(rate, stay.nights);
  if (
    !Number.isSafeInteger(estimate.subtotalCents) ||
    estimate.subtotalCents < 0
  ) {
    return { issue: "An accommodation estimate is unavailable for this stay." };
  }
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
  return {
    confirmation: Object.freeze({
      suiteSlug: suite.slug,
      suiteName: suite.name,
      checkIn,
      checkOut,
      nights: stay.nights,
      guests: Object.freeze({ ...guests }),
      quote: Object.freeze(estimate),
      policyTimes: Object.freeze({
        checkInFrom: policyTimes?.checkInFrom,
        checkOutBy: policyTimes?.checkOutBy,
      }),
      primaryGuest: guest.firstName.trim() + " " + guest.lastName.trim(),
      reference: "RS-DEMO-" + suffix,
      chargedCents: 0 as const,
    }),
  };
}
