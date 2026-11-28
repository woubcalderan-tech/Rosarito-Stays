import {
  ArrowRight,
  CalendarDays,
  Moon,
  Pencil,
  UsersRound,
} from "lucide-react";
import type { Suite } from "../types/content";
import { property } from "../config/site";
import { PolicyTime } from "../ui/PolicyTime";
import { displayDate } from "./calendar-date";
import { BookingSuiteImage, money } from "./BookingSuites";
import type { Guests, PricingService } from "./reservation";

type Quote = ReturnType<PricingService["estimate"]>;

interface StayDetails {
  suite: Suite;
  checkIn: string;
  checkOut: string;
  guests: Guests;
  nights: number;
}

export interface ReservationSnapshot extends StayDetails {
  quote: Quote;
}

export function nightLabel(nights: number) {
  return nights + (nights === 1 ? " night" : " nights");
}

export function guestLabel(guests: Guests) {
  if (guests.adults < 1 || guests.children < 0) return "Choose guests";
  const adults = guests.adults + (guests.adults === 1 ? " adult" : " adults");
  return guests.children
    ? adults +
        ", " +
        guests.children +
        (guests.children === 1 ? " child" : " children")
    : adults;
}

function quoteLabel(quote: Quote, cents: number) {
  return money(cents, quote.currency) + " " + quote.currency;
}

export function ReservationStay({
  stay,
  showPolicy,
  compactQuote,
}: {
  stay: StayDetails;
  showPolicy?: boolean;
  compactQuote?: Quote;
}) {
  const { suite, checkIn, checkOut, nights, guests } = stay;
  const policies = property.guestPolicies;
  return (
    <div className="booking-summary-suite">
      <BookingSuiteImage suite={suite} sizes="(width < 48rem) 45vw, 22rem" />
      <div>
        <h3>{suite.name}</h3>
        <ul>
          <li>
            <CalendarDays aria-hidden="true" />
            <span>Check-in: {displayDate(checkIn) || "—"}</span>
          </li>
          <li>
            <CalendarDays aria-hidden="true" />
            <span>Check-out: {displayDate(checkOut) || "—"}</span>
          </li>
          <li>
            <Moon aria-hidden="true" />
            <span>{nights ? nightLabel(nights) : "Choose stay dates"}</span>
          </li>
          <li>
            <UsersRound aria-hidden="true" />
            <span>{guestLabel(guests)}</span>
          </li>
          {showPolicy && policies?.checkInFrom && (
            <li className="checkout-policy">
              Check-in from <PolicyTime value={policies.checkInFrom} />
            </li>
          )}
          {showPolicy && policies?.checkOutBy && (
            <li className="checkout-policy">
              Check-out by <PolicyTime value={policies.checkOutBy} />
            </li>
          )}
        </ul>
      </div>
      {compactQuote && (
        <p className="checkout-compact-estimate">
          Estimated total{" "}
          <strong>
            {quoteLabel(compactQuote, compactQuote.subtotalCents)}
          </strong>
        </p>
      )}
    </div>
  );
}

export function ReservationPricing({
  quote,
  nights,
  checkout = false,
}: {
  quote?: Quote;
  nights: number;
  checkout?: boolean;
}) {
  const subtotal =
    quote && nights ? quoteLabel(quote, quote.subtotalCents) : "—";
  return (
    <>
      <dl className="booking-price-list">
        <div>
          <dt>Nightly rate</dt>
          <dd>{quote ? quoteLabel(quote, quote.nightlyCents) : "—"}</dd>
        </div>
        <div>
          <dt>
            Accommodation subtotal
            {checkout && nights > 0 ? " (" + nightLabel(nights) + ")" : ""}
          </dt>
          <dd>
            <strong>{subtotal}</strong>
          </dd>
        </div>
        <div>
          <dt>Taxes and additional fees</dt>
          <dd>{checkout ? "Not configured" : "Unconfigured"}</dd>
        </div>
      </dl>
      <div className="booking-estimate" aria-live="polite" aria-atomic="true">
        <p>Estimated accommodation total</p>
        <strong>{subtotal}</strong>
        <small>
          {checkout
            ? "Before any applicable taxes and fees."
            : "Before taxes or fees. This estimate cannot be paid."}
        </small>
      </div>
    </>
  );
}

export function BookingSummary({
  suite,
  checkIn,
  checkOut,
  guests,
  nights,
  quote,
  valid,
  onContinue,
}: {
  suite?: Suite;
  checkIn: string;
  checkOut: string;
  guests: Guests;
  nights: number;
  quote?: Quote;
  valid: boolean;
  onContinue: () => void;
}) {
  return (
    <aside
      className="booking-summary"
      aria-labelledby="booking-summary-heading"
    >
      <h2 id="booking-summary-heading">Your Reservation</h2>
      {suite && (
        <ReservationStay stay={{ suite, checkIn, checkOut, guests, nights }} />
      )}
      <ReservationPricing quote={quote} nights={nights} />
      <button
        type="button"
        className="action action--primary booking-continue"
        disabled={!valid}
        onClick={onContinue}
      >
        Continue to Guest Details <ArrowRight size={16} aria-hidden="true" />
      </button>
      <a href="#booking-availability-heading" className="booking-edit">
        <Pencil size={14} aria-hidden="true" /> Edit stay details
      </a>
      <p className="booking-disclosure">
        Availability, reservations, and payments are simulated. Use fictional
        details to try the booking flow.
      </p>
    </aside>
  );
}
