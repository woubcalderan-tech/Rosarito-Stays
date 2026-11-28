import assert from "node:assert/strict";
import test from "node:test";
import {
  blankGuest,
  guestLimits,
  internationalPhone,
  regionName,
  validateGuest,
} from "../src/booking/guest-details.ts";
import { resolveCheckoutStage } from "../src/booking/checkout-stage.ts";

const guest = {
  ...blankGuest,
  firstName: "Élodie Anne",
  lastName: "Nguyễn-O’Bryan",
  email: "b2-guest@example.invalid",
  callingCode: "+44",
  phone: "7700 900123",
  region: "GB",
  arrival: "17:30",
  requests: "Fictional test request.",
};

test("required and malformed guest fields have individual errors", () => {
  assert.deepEqual(Object.keys(validateGuest(blankGuest)), [
    "firstName",
    "lastName",
    "email",
    "phone",
    "region",
  ]);
  const errors = validateGuest({
    ...guest,
    email: "example",
    phone: "abc",
    region: "ZZ",
    arrival: "25:90",
    requests: "x".repeat(guestLimits.requests + 1),
  });
  assert.deepEqual(Object.keys(errors), [
    "email",
    "phone",
    "region",
    "arrival",
    "requests",
  ]);
  assert.equal(regionName("ZZ"), "");
});

test("international names and optional preferences validate independently", () => {
  assert.deepEqual(validateGuest(guest), {});
  assert.deepEqual(
    validateGuest({
      ...guest,
      firstName: "محمد",
      lastName: "王",
      arrival: "",
      requests: "",
    }),
    {},
  );
  assert.match(regionName("JP"), /Japan/);
});

test("telephone accepts a selected calling code or a complete international number", () => {
  assert.equal(internationalPhone("+44", "7700 900123"), "+447700900123");
  assert.equal(
    internationalPhone("other", "+358 40 123 4567"),
    "+358401234567",
  );
  assert.equal(
    internationalPhone("other", "0044 7700 900123"),
    "+447700900123",
  );
  assert.equal(internationalPhone("other", "7700 900123"), "");
  assert.equal(internationalPhone("+1", "23"), "");
  assert.equal(internationalPhone("+1", "+1234567890123456"), "");
});

test("checkout stages require a valid stay and a submitted valid guest form", () => {
  assert.equal(resolveCheckoutStage(null, true, true), "suite-dates");
  assert.equal(
    resolveCheckoutStage("guest-details", false, true),
    "suite-dates",
  );
  assert.equal(
    resolveCheckoutStage("guest-details", true, false),
    "guest-details",
  );
  assert.equal(
    resolveCheckoutStage("review-payment", false, true),
    "suite-dates",
  );
  assert.equal(
    resolveCheckoutStage("review-payment", true, false),
    "guest-details",
  );
  assert.equal(
    resolveCheckoutStage("review-payment", true, true),
    "review-payment",
  );
  assert.equal(
    resolveCheckoutStage("confirmation", true, true),
    "review-payment",
  );
  assert.equal(
    resolveCheckoutStage("confirmation", true, false),
    "guest-details",
  );
});
