import { CalendarDays, Moon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { propertyImage } from "../assets/images/homepage";
import { AvailabilityCalendar } from "../booking/AvailabilityCalendar";
import { BookingProgress } from "../booking/BookingProgress";
import { CheckoutGuestDetails } from "../booking/CheckoutGuestDetails";
import { CheckoutConfirmation } from "../booking/CheckoutConfirmation";
import { CheckoutReview } from "../booking/CheckoutReview";
import {
  BookingSuites,
  BookingSuiteImage,
  SuiteFacts,
} from "../booking/BookingSuites";
import { BookingSummary, nightLabel } from "../booking/BookingSummary";
import { displayDate, propertyToday } from "../booking/calendar-date";
import { resolveCheckoutStage } from "../booking/checkout-stage";
import type { CheckoutStage } from "../booking/checkout-stage";
import { createDemoAvailability } from "../booking/demo-availability";
import { completeDemoReservation } from "../booking/demo-confirmation";
import type { DemoConfirmation } from "../booking/demo-confirmation";
import { blankGuest, validateGuest } from "../booking/guest-details";
import type { GuestField } from "../booking/guest-details";
import {
  accommodationPricing,
  checkStay,
  guestIssue,
  readBookingQuery,
} from "../booking/reservation";
import type { Guests, StayRules } from "../booking/reservation";
import { property } from "../config/site";
import { getSuite, listSuites } from "../services/suites";
import { Metadata } from "../ui/Content";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import "../styles/booking-page.css";
import "../styles/checkout.css";
import "../styles/confirmation.css";

const suites = listSuites();
const defaultSuite =
  suites.find(({ id }) => id === property.initialFeaturedSuiteId) ?? suites[0];
const availability = createDemoAvailability(
  property.booking.unavailableDays ?? {},
);
const intro =
  "Choose a suite and explore dates and prices for a simulated stay.";
const hero =
  property.booking.hero && propertyImage(property.booking.hero, "100vw");

function stayRules(now: Date): StayRules {
  const today = propertyToday(property.location?.timezone ?? "UTC", now);
  const booking = property.booking;
  return {
    earliest:
      booking.earliestCheckIn && booking.earliestCheckIn > today
        ? booking.earliestCheckIn
        : today,
    latestArrival: booking.latestCheckIn,
    latestDeparture: booking.latestCheckOut,
    minimumNights: Math.max(1, booking.minimumNights),
  };
}

function confirmationQuery(confirmation: DemoConfirmation) {
  return new URLSearchParams({
    step: "confirmation",
    suite: confirmation.suiteSlug,
    checkIn: confirmation.checkIn,
    checkOut: confirmation.checkOut,
    adults: String(confirmation.guests.adults),
    children: String(confirmation.guests.children),
  });
}

function GuestControl({
  label,
  value,
  first,
  last,
  onChange,
}: {
  label: string;
  value: number;
  first: number;
  last: number;
  onChange: (value: number) => void;
}) {
  const options = Array.from(
    { length: Math.max(0, last - first + 1) },
    (_, index) => index + first,
  );
  const invalid = !options.includes(value);
  const id = "booking-" + label.toLowerCase();
  return (
    <div className="booking-control">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {invalid && (
          <option value={value} disabled>
            Adjust count
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function BookingPage() {
  const [params, setParams] = useSearchParams();
  const selection = readBookingQuery(params, defaultSuite?.slug ?? "");
  const { slug, checkIn, checkOut, guests, invalidParameters } = selection;
  const suite = getSuite(slug);
  const [mode, setMode] = useState<"arrival" | "departure">(() =>
    checkIn && !checkOut ? "departure" : "arrival",
  );
  const [guest, setGuest] = useState(blankGuest);
  const [guestComplete, setGuestComplete] = useState(false);
  const [confirmation, setConfirmation] = useState<DemoConfirmation>();
  const completionLock = useRef(false);
  const [explicitDeparture, setExplicitDeparture] = useState(false);
  const calendarSection = useRef<HTMLElement>(null);
  const [clock, setClock] = useState(() => new Date());
  const booking = property.booking;
  const rules = stayRules(clock);
  const stay = suite
    ? checkStay(suite.id, checkIn, checkOut, rules, availability)
    : { nights: 0, issue: "" };
  const capacity = suite?.maximumGuests ?? 0;
  const occupancyIssue = suite ? guestIssue(guests, capacity) : "";
  const rate = suite?.details?.nightlyRate;
  const quote = rate && accommodationPricing.estimate(rate, stay.nights);
  const snapshot =
    suite && stay.nights && !occupancyIssue && !invalidParameters && quote
      ? { suite, guests, checkIn, checkOut, nights: stay.nights, quote }
      : undefined;
  const requestedStage = params.get("step");
  const stage = resolveCheckoutStage(
    requestedStage,
    Boolean(snapshot),
    guestComplete && Object.keys(validateGuest(guest)).length === 0,
    Boolean(confirmation),
  );
  const previousStage = useRef(stage);
  const choosingCheckout =
    mode === "departure" && Boolean(displayDate(checkIn));
  const messages = [
    invalidParameters &&
      "Some booking link parameters conflict. Update your selection.",
    !suite &&
      params.has("suite") &&
      "The suite in this link is unavailable. Choose a suite to continue.",
    stay.issue,
    occupancyIssue,
    suite && !rate && "Pricing for this suite is unavailable.",
  ].filter(Boolean);

  // Time-sensitive validation is refreshed when a visitor returns to this tab.
  useEffect(() => {
    const refresh = () => setClock(new Date());
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (confirmation) {
      const canonical = confirmationQuery(confirmation);
      if (canonical.toString() !== params.toString()) {
        void setParams(canonical, { replace: true, preventScrollReset: true });
      }
      return;
    }
    if (requestedStage === null || requestedStage === stage) return;
    const canonical = new URLSearchParams(params);
    if (stage === "suite-dates") canonical.delete("step");
    else canonical.set("step", stage);
    void setParams(canonical, { replace: true, preventScrollReset: true });
  }, [confirmation, params, requestedStage, setParams, stage]);

  useEffect(() => {
    if (previousStage.current === stage) return;
    previousStage.current = stage;
    document.getElementById("booking-title")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [stage]);

  function goToStage(next: CheckoutStage) {
    if (next === "confirmation" || (next !== "suite-dates" && !snapshot))
      return;
    const query = new URLSearchParams(params);
    if (next === "suite-dates") query.delete("step");
    else query.set("step", next);
    void setParams(query, { preventScrollReset: true });
  }

  function editGuest(field: GuestField, value: string) {
    setGuest((previous) => ({ ...previous, [field]: value }));
    setGuestComplete(false);
  }

  function reviewGuest() {
    if (!snapshot || Object.keys(validateGuest(guest)).length) return;
    setGuestComplete(true);
    goToStage("review-payment");
  }

  function complete(paymentSelected: boolean, acknowledged: boolean) {
    if (completionLock.current) return "";
    const result = completeDemoReservation({
      suite,
      checkIn,
      checkOut,
      guests,
      guest,
      rules: stayRules(new Date()),
      availability,
      policyTimes: property.guestPolicies,
      validParameters: !invalidParameters,
      paymentSelected,
      acknowledged,
    });
    if (!result.confirmation) return result.issue;
    completionLock.current = true;
    setConfirmation(result.confirmation);
    setGuest(blankGuest);
    setGuestComplete(false);
    return "";
  }

  function startNew() {
    completionLock.current = false;
    setConfirmation(undefined);
    setGuest(blankGuest);
    setGuestComplete(false);
    setMode("arrival");
    setExplicitDeparture(false);
    void setParams(new URLSearchParams(), {
      replace: true,
      preventScrollReset: true,
      flushSync: true,
    });
  }

  function update(
    next: Partial<{
      slug: string;
      checkIn: string;
      checkOut: string;
      guests: Guests;
    }>,
  ) {
    const values = { ...selection, ...next };
    const query = new URLSearchParams();
    if (values.slug || params.has("suite")) query.set("suite", values.slug);
    if (values.checkIn) query.set("checkIn", values.checkIn);
    if (values.checkOut) query.set("checkOut", values.checkOut);
    query.set("adults", String(values.guests.adults));
    query.set("children", String(values.guests.children));
    void setParams(query, { replace: true, preventScrollReset: true });
  }

  function pickDate(date: string) {
    if (choosingCheckout && (date > checkIn || explicitDeparture)) {
      update({ checkOut: date });
      setExplicitDeparture(false);
      if (
        suite &&
        !checkStay(suite.id, checkIn, date, rules, availability).issue
      )
        setMode("arrival");
      return;
    }
    update({ checkIn: date, checkOut: "" });
    setMode("departure");
    setExplicitDeparture(false);
  }

  function editDate(departure: boolean) {
    const hasArrival = Boolean(displayDate(checkIn));
    setMode(departure && hasArrival ? "departure" : "arrival");
    setExplicitDeparture(departure && hasArrival);
    calendarSection.current
      ?.querySelector<HTMLButtonElement>(
        ".booking-date-grid button[tabindex='0']",
      )
      ?.focus();
  }

  function selectSuite(next: string) {
    update({ slug: next });
    setMode(checkIn && !checkOut ? "departure" : "arrival");
    setExplicitDeparture(false);
  }

  const maxAdults = Math.max(1, capacity - Math.max(0, guests.children));
  const maxChildren = Math.max(0, capacity - Math.max(1, guests.adults));

  if (confirmation) {
    return (
      <div className="booking-page checkout-page confirmation-page">
        <CheckoutConfirmation
          confirmation={confirmation}
          onStartNew={startNew}
        />
      </div>
    );
  }

  if (stage === "guest-details" && snapshot) {
    return (
      <div className="booking-page checkout-page">
        <CheckoutGuestDetails
          guest={guest}
          stay={snapshot}
          onChange={editGuest}
          onContinue={reviewGuest}
          onStage={goToStage}
        />
      </div>
    );
  }

  if (stage === "review-payment" && snapshot) {
    return (
      <div className="booking-page checkout-page">
        <CheckoutReview
          key={[slug, checkIn, checkOut, guests.adults, guests.children].join(
            ":",
          )}
          guest={guest}
          stay={snapshot}
          onStage={goToStage}
          onComplete={complete}
        />
      </div>
    );
  }

  return (
    <div className="booking-page">
      <Metadata title="Book Your Stay" description={intro} />
      <section className="booking-hero" aria-labelledby="booking-title">
        {hero && <ResponsiveImage {...hero} priority />}
        <div className="booking-hero-copy">
          {booking.heroEyebrow && (
            <p className="eyebrow">{booking.heroEyebrow}</p>
          )}
          <h1 id="booking-title" tabIndex={-1}>
            Book Your Stay
          </h1>
          <p>{intro}</p>
        </div>
      </section>
      <BookingProgress current="suite-dates" />
      {suites.length === 0 ? (
        <p className="booking-empty">
          This property has no suites configured for booking.
        </p>
      ) : (
        <div className="booking-grid">
          <BookingSuites
            suites={suites}
            selected={suite}
            onSelect={selectSuite}
          />
          <section
            ref={calendarSection}
            className="booking-column booking-availability booking-divider"
            aria-labelledby="booking-availability-heading"
          >
            <div className="booking-column-heading">
              <span aria-hidden="true">2</span>
              <div>
                <h2 id="booking-availability-heading" tabIndex={-1}>
                  Check Availability
                </h2>
                <p>
                  {suite
                    ? "Simulated availability for " + suite.name + "."
                    : "Choose a suite to see its simulated dates."}
                </p>
              </div>
            </div>
            {suite && (
              <>
                <div className="booking-availability-suite">
                  <BookingSuiteImage
                    suite={suite}
                    sizes="(width < 48rem) 45vw, 16rem"
                  />
                  <div>
                    <h3>{suite.name}</h3>
                    <SuiteFacts suite={suite} />
                  </div>
                </div>
                <AvailabilityCalendar
                  suiteId={suite.id}
                  service={availability}
                  rules={rules}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  choosingCheckout={choosingCheckout}
                  validRange={Boolean(stay.nights)}
                  onSelect={pickDate}
                />
                <ul className="booking-legend">
                  <li>
                    <span data-legend="selected" />
                    Selected stay
                  </li>
                  <li>
                    <span data-legend="available" />
                    Available
                  </li>
                  <li>
                    <span data-legend="unavailable" />
                    Unavailable night
                  </li>
                </ul>
                <div className="booking-controls">
                  {[
                    ["Check-in", checkIn, false],
                    ["Check-out", checkOut, true],
                  ].map(([label, value, departure]) => (
                    <div className="booking-control" key={String(label)}>
                      <span
                        id={
                          departure ? "booking-check-out" : "booking-check-in"
                        }
                      >
                        {label}
                      </span>
                      <button
                        type="button"
                        aria-labelledby={
                          (departure
                            ? "booking-check-out"
                            : "booking-check-in") +
                          (departure
                            ? " booking-out-value"
                            : " booking-in-value")
                        }
                        onClick={() => editDate(Boolean(departure))}
                      >
                        <CalendarDays aria-hidden="true" size={16} />
                        <span
                          id={
                            departure ? "booking-out-value" : "booking-in-value"
                          }
                        >
                          {displayDate(String(value)) || "Choose date"}
                        </span>
                      </button>
                    </div>
                  ))}
                  <GuestControl
                    label="Adults"
                    value={guests.adults}
                    first={1}
                    last={maxAdults}
                    onChange={(adults) =>
                      update({ guests: { ...guests, adults } })
                    }
                  />
                  <GuestControl
                    label="Children"
                    value={guests.children}
                    first={0}
                    last={maxChildren}
                    onChange={(children) =>
                      update({ guests: { ...guests, children } })
                    }
                  />
                  <p className="booking-night-count">
                    <Moon size={15} aria-hidden="true" />
                    {stay.nights ? nightLabel(stay.nights) : "— nights"}
                  </p>
                </div>
                <div className="booking-calendar-tools">
                  <p aria-live="polite">
                    {choosingCheckout
                      ? "Choose your check-out date."
                      : stay.nights
                        ? "Dates selected."
                        : "Choose your check-in date."}
                  </p>
                  <button
                    type="button"
                    disabled={!checkIn && !checkOut}
                    onClick={() => {
                      update({ checkIn: "", checkOut: "" });
                      setMode("arrival");
                      setExplicitDeparture(false);
                    }}
                  >
                    Clear dates
                  </button>
                </div>
              </>
            )}
            <div className="booking-validation" role="status">
              {messages.map((message) => (
                <p key={String(message)}>{message}</p>
              ))}
            </div>
          </section>
          <div className="booking-summary-column">
            <BookingSummary
              suite={suite}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              nights={stay.nights}
              quote={quote}
              valid={Boolean(snapshot)}
              onContinue={() => goToStage("guest-details")}
            />
          </div>
        </div>
      )}
    </div>
  );
}
