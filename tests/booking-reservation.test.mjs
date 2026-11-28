import assert from "node:assert/strict";
import test from "node:test";
import { URLSearchParams } from "node:url";
import {
  dateKey,
  dateNumber,
  monthStart,
  monthShift,
  propertyToday,
} from "../src/booking/calendar-date.ts";
import {
  accommodationPricing,
  checkStay,
  guestIssue,
  readBookingQuery,
} from "../src/booking/reservation.ts";
import { createDemoAvailability } from "../src/booking/demo-availability.ts";
import { rosaritoDemo } from "../src/config/rosarito-demo.ts";

const rules = {
  earliest: "2027-07-01",
  latestArrival: "9999-12-30",
  latestDeparture: "9999-12-31",
  minimumNights: 1,
};
const availability = createDemoAvailability(
  rosaritoDemo.booking.unavailableDays,
);
const stay = (suite, start, end, overrides) =>
  checkStay(suite, start, end, { ...rules, ...overrides }, availability);

test("each configured suite has independent, repeatable availability", () => {
  const ranges = { oceanview: 8, courtyard: 19, terrace: 5, garden: 11 };
  for (const suite of rosaritoDemo.suites) {
    const stamp = "2027-07-" + String(ranges[suite.id]).padStart(2, "0");
    const day = dateNumber(stamp);
    assert.equal(
      availability.firstUnavailableNight(suite.id, day, day + 1),
      day,
    );
    for (const other of rosaritoDemo.suites.filter(
      (other) => other !== suite,
    )) {
      assert.equal(
        availability.firstUnavailableNight(other.id, day, day + 1),
        undefined,
      );
    }
    const nextMonth = dateNumber(stamp.replace("-07-", "-08-"));
    assert.equal(
      availability.firstUnavailableNight(suite.id, nextMonth, nextMonth + 1),
      nextMonth,
    );
  }
});

test("blocked nights invalidate a stay while check-out can occur on the first blocked date", () => {
  assert.deepEqual(stay("courtyard", "2027-07-15", "2027-07-19"), {
    nights: 4,
    issue: "",
  });
  assert.match(
    stay("courtyard", "2027-07-15", "2027-07-22").issue,
    /Jul 19, 2027/,
  );
  assert.match(stay("courtyard", "2027-07-19", "").issue, /unavailable/);
  assert.equal(stay("terrace", "2027-07-18", "2027-07-22").nights, 4);
  assert.match(
    stay("courtyard", "2027-07-18", "2027-07-22").issue,
    /unavailable/,
  );
});

test("calendar dates reject past, malformed and reversed selections", () => {
  assert.match(stay("courtyard", "2027-06-30", "2027-07-01").issue, /past/);
  assert.match(stay("courtyard", "2027-07-05", "2027-07-05").issue, /after/);
  assert.match(stay("courtyard", "2027-07-05", "2027-07-04").issue, /after/);
  assert.match(stay("courtyard", "", "2027-07-04").issue, /first/);
  assert.match(
    stay("courtyard", "2027-02-29", "2027-07-04").issue,
    /valid calendar/,
  );
  assert.equal(dateNumber("0000-01-01"), undefined);
  assert.match(stay("courtyard", "9999-12-31", "").issue, /booking window/);
});

test("month and year transitions, leap years, and Tijuana daylight-saving boundaries", () => {
  assert.equal(dateKey(monthStart(dateNumber("2027-12-31"), 1)), "2028-01-01");
  assert.equal(dateKey(monthShift(dateNumber("2028-01-31"), 1)), "2028-02-29");
  assert.equal(dateKey(monthShift(dateNumber("2028-02-29"), 12)), "2029-02-28");
  assert.equal(dateNumber("2028-03-13") - dateNumber("2028-03-11"), 2);
  assert.equal(dateNumber("2027-11-08") - dateNumber("2027-11-06"), 2);
  const zone = "America/Tijuana";
  assert.equal(
    propertyToday(zone, new Date("2027-03-14T07:30:00Z")),
    "2027-03-13",
  );
  assert.equal(
    propertyToday(zone, new Date("2027-03-15T07:30:00Z")),
    "2027-03-15",
  );
  assert.equal(
    propertyToday(zone, new Date("2027-11-08T07:30:00Z")),
    "2027-11-07",
  );
  assert.equal(stay("courtyard", "2027-12-31", "2028-01-02").nights, 2);
  assert.equal(stay("courtyard", "2028-02-29", "2028-03-01").nights, 1);
});

test("guest capacity and integer-cent quotes follow the configured suite", () => {
  const expected = {
    oceanview: [6, 19900],
    courtyard: [4, 14900],
    terrace: [4, 17900],
    garden: [4, 15900],
  };
  for (const suite of rosaritoDemo.suites) {
    const [capacity, nightlyCents] = expected[suite.id];
    assert.equal(suite.maximumGuests, capacity);
    assert.equal(
      guestIssue({ adults: 2, children: capacity - 2 }, capacity),
      "",
    );
    assert.match(
      guestIssue({ adults: 2, children: capacity - 1 }, capacity),
      /group size/,
    );
    assert.deepEqual(
      accommodationPricing.estimate(suite.details.nightlyRate, 3),
      {
        nightlyCents,
        subtotalCents: nightlyCents * 3,
        currency: "USD",
      },
    );
  }
  assert.match(guestIssue({ adults: 0, children: 1 }, 4), /one adult/);
  assert.equal(
    accommodationPricing.estimate({ amount: 149.01, currency: "USD" }, 3)
      .subtotalCents,
    44703,
  );
});

test("legacy and split guest query parameters hydrate predictably", () => {
  const read = (value) =>
    readBookingQuery(new URLSearchParams(value), "courtyard-suite");
  assert.equal(read("").slug, "courtyard-suite");
  assert.equal(read("suite=unknown").slug, "unknown");
  assert.deepEqual(
    read("suite=terrace-suite&checkIn=2027-07-15&checkOut=2027-07-18&guests=3"),
    {
      slug: "terrace-suite",
      checkIn: "2027-07-15",
      checkOut: "2027-07-18",
      guests: { adults: 3, children: 0 },
      invalidParameters: false,
    },
  );
  assert.deepEqual(read("adults=2&children=2").guests, {
    adults: 2,
    children: 2,
  });
  assert.equal(read("suite=one&suite=two").invalidParameters, true);
  assert.equal(read("children=1&guests=2").invalidParameters, true);
  assert.equal(read("guests=2.5").guests.adults, -1);
  assert.equal(read("guests=9999999999999999").guests.adults, -1);
});
