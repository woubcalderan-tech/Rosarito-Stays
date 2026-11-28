import assert from "node:assert/strict";
import test from "node:test";
import { resolveCheckoutStage } from "../src/booking/checkout-stage.ts";
import { createDemoAvailability } from "../src/booking/demo-availability.ts";
import { completeDemoReservation } from "../src/booking/demo-confirmation.ts";
import { blankGuest } from "../src/booking/guest-details.ts";
import { rosaritoDemo } from "../src/config/rosarito-demo.ts";

const guest = {
  ...blankGuest,
  firstName: "Demo",
  lastName: "Visitor",
  email: "demo@example.invalid",
  phone: "202 555 0100",
  region: "US",
  requests: "Sample request",
};
const availability = createDemoAvailability(
  rosaritoDemo.booking.unavailableDays,
);
const rules = {
  earliest: "2027-07-01",
  latestArrival: "9999-12-30",
  latestDeparture: "9999-12-31",
  minimumNights: 1,
};
const input = {
  suite: rosaritoDemo.suites[1],
  checkIn: "2027-07-01",
  checkOut: "2027-07-04",
  guests: { adults: 2, children: 0 },
  guest,
  rules,
  availability,
  policyTimes: rosaritoDemo.guestPolicies,
  validParameters: true,
  paymentSelected: true,
  acknowledged: true,
};

test("all four suites generate independent frozen confirmations with accurate estimates and zero charges", () => {
  const references = new Set();
  for (const suite of rosaritoDemo.suites) {
    const { confirmation } = completeDemoReservation({ ...input, suite });
    assert(confirmation);
    assert.equal(
      confirmation.quote.subtotalCents,
      suite.details.nightlyRate.amount * 300,
    );
    assert.equal(confirmation.chargedCents, 0);
    assert.equal(confirmation.primaryGuest, "Demo Visitor");
    assert.equal(confirmation.policyTimes.checkInFrom, "15:00");
    assert.match(confirmation.reference, /^RS-DEMO-[\dA-F]{16}$/);
    assert(!references.has(confirmation.reference));
    references.add(confirmation.reference);
    for (const value of [
      confirmation,
      confirmation.quote,
      confirmation.guests,
      confirmation.policyTimes,
    ])
      assert(Object.isFrozen(value));
    assert.doesNotMatch(
      JSON.stringify(confirmation),
      /demo@example|Sample request|202 555/,
    );
  }
});

test("completion rechecks suite, dates, occupancy, guest and simulated payment", () => {
  for (const [patch, pattern] of [
    [{ suite: undefined }, /suite/],
    [{ validParameters: false }, /suite/],
    [{ rules: { ...rules, earliest: "2027-07-14" } }, /past/],
    [{ checkOut: "2027-07-22" }, /unavailable/],
    [{ guests: { adults: 3, children: 2 } }, /group size/],
    [{ guest: { ...guest, email: "malformed" } }, /guest details/],
    [{ paymentSelected: false }, /simulated payment/],
    [{ acknowledged: false }, /acknowledge/],
  ]) {
    const result = completeDemoReservation({ ...input, ...patch });
    assert(!result.confirmation);
    assert.match(result.issue, pattern);
  }
});

test("completed state is protected across checkout history and a reload has no confirmation", () => {
  assert.equal(
    resolveCheckoutStage("confirmation", true, false),
    "guest-details",
  );
  assert.equal(
    resolveCheckoutStage("confirmation", false, false),
    "suite-dates",
  );
  assert.equal(
    resolveCheckoutStage("confirmation", true, false, true),
    "confirmation",
  );
  assert.equal(
    resolveCheckoutStage("guest-details", true, false, true),
    "confirmation",
  );
});
