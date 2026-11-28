export const checkoutStages = [
  "suite-dates",
  "guest-details",
  "review-payment",
  "confirmation",
] as const;
export type CheckoutStage = (typeof checkoutStages)[number];

export function resolveCheckoutStage(
  requested: string | null,
  validStay: boolean,
  guestComplete: boolean,
  completed = false,
): CheckoutStage {
  if (completed) return "confirmation";
  if (!validStay) return "suite-dates";
  if (requested === "review-payment" || requested === "confirmation") {
    return guestComplete ? "review-payment" : "guest-details";
  }
  return requested === "guest-details" ? "guest-details" : "suite-dates";
}
