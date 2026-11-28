import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Moon,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { propertyImage } from "../assets/images/homepage";
import { paths, property } from "../config/site";
import { getSuite } from "../services/suites";
import { Metadata } from "../ui/Content";
import { PolicyTime } from "../ui/PolicyTime";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { BookingProgress } from "./BookingProgress";
import { BookingSuiteImage, money } from "./BookingSuites";
import { ReservationPricing, nightLabel } from "./BookingSummary";
import { displayDate } from "./calendar-date";
import type { DemoConfirmation } from "./demo-confirmation";

const { residence, destinationGuide, dining, home } = property;
const explorePhoto = home.discovery.explore.photo;
const diningPhoto = home.discovery.dining.photo;
const discoveries = [
  {
    label: "The Residence",
    to: paths.residence,
    photo: residence?.architecture ?? residence?.hero,
  },
  {
    label: home.discovery.explore.heading,
    to: paths.exploreRosarito,
    photo: destinationGuide &&
      explorePhoto && {
        ...explorePhoto,
        id: explorePhoto.mobileId ?? explorePhoto.id,
        mobileId: undefined,
      },
  },
  {
    label: home.discovery.dining.heading,
    to: paths.dining,
    photo: dining &&
      diningPhoto && {
        ...diningPhoto,
        id: diningPhoto.mobileId ?? diningPhoto.id,
        mobileId: undefined,
      },
  },
];

const description =
  "You’ve successfully completed the " +
  property.brand.name +
  " demonstration reservation experience.";

export function CheckoutConfirmation({
  confirmation,
  onStartNew,
}: {
  confirmation: DemoConfirmation;
  onStartNew: () => void;
}) {
  const [copyMessage, setCopyMessage] = useState("");
  const suite = getSuite(confirmation.suiteSlug);
  const { checkIn, checkOut, nights, guests, quote, reference, policyTimes } =
    confirmation;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopyMessage("Reference copied.");
    } catch {
      setCopyMessage(
        "Clipboard unavailable. Select and copy the reference manually.",
      );
    }
  }

  return (
    <div className="confirmation-content">
      <Metadata title="Demo Reservation Complete" description={description} />
      <BookingProgress current="confirmation" />
      <section className="confirmation-intro" aria-labelledby="booking-title">
        <span className="confirmation-check">
          <Check aria-hidden="true" />
        </span>
        {property.booking.heroEyebrow && (
          <p className="eyebrow">{property.booking.heroEyebrow}</p>
        )}
        <h1 id="booking-title" tabIndex={-1}>
          {property.booking.confirmationHeading ?? "Demonstration Complete"}
        </h1>
        <p>{description}</p>
      </section>
      <p className="checkout-notice confirmation-notice">
        <Info size={19} aria-hidden="true" />
        <strong>
          Demonstration reservation complete. No actual booking or payment has
          been processed.
        </strong>
      </p>
      <section
        className="checkout-card confirmation-reference"
        aria-labelledby="confirmation-reference-heading"
      >
        <h2 id="confirmation-reference-heading" className="eyebrow">
          Demo Reservation Reference
        </h2>
        <div>
          <code>{reference}</code>
          <button
            type="button"
            className="checkout-edit"
            onClick={() => void copyReference()}
          >
            <Copy size={16} aria-hidden="true" /> Copy Reference
          </button>
        </div>
        <p>This is a demonstration reference only.</p>
        <p className="confirmation-copy-status" role="status">
          {copyMessage}
        </p>
      </section>
      <div className="confirmation-details">
        <section
          className="checkout-card confirmation-stay"
          aria-labelledby="confirmation-stay-heading"
        >
          <h2 id="confirmation-stay-heading">Your Stay</h2>
          <div className="confirmation-stay-layout">
            {suite && (
              <BookingSuiteImage
                suite={suite}
                sizes="(width < 25rem) 92vw, (width < 48rem) 45vw, 42vw"
              />
            )}
            <div>
              <h3>{confirmation.suiteName}</h3>
              <ul>
                <li>
                  <UsersRound aria-hidden="true" />
                  <span>
                    Primary guest: <strong>{confirmation.primaryGuest}</strong>
                  </span>
                </li>
                <li>
                  <CalendarDays aria-hidden="true" />
                  <span>Check-in: {displayDate(checkIn)}</span>
                </li>
                <li>
                  <CalendarDays aria-hidden="true" />
                  <span>Check-out: {displayDate(checkOut)}</span>
                </li>
                <li>
                  <Moon aria-hidden="true" />
                  <span>{nightLabel(nights)}</span>
                </li>
                <li>
                  <UsersRound aria-hidden="true" />
                  <span>
                    {guests.adults} {guests.adults === 1 ? "adult" : "adults"},{" "}
                    {guests.children}{" "}
                    {guests.children === 1 ? "child" : "children"}
                  </span>
                </li>
              </ul>
              {(policyTimes.checkInFrom || policyTimes.checkOutBy) && (
                <ul className="confirmation-policy">
                  {policyTimes.checkInFrom && (
                    <li>
                      <Clock aria-hidden="true" />
                      <span>
                        Check-in from{" "}
                        <PolicyTime value={policyTimes.checkInFrom} />
                      </span>
                    </li>
                  )}
                  {policyTimes.checkOutBy && (
                    <li>
                      <Clock aria-hidden="true" />
                      <span>
                        Check-out by{" "}
                        <PolicyTime value={policyTimes.checkOutBy} />
                      </span>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </section>
        <section
          className="checkout-card confirmation-pricing"
          aria-labelledby="confirmation-pricing-heading"
        >
          <h2 id="confirmation-pricing-heading">Reservation Summary</h2>
          <ReservationPricing quote={quote} nights={nights} checkout />
          <p className="confirmation-charge">
            <CheckCircle2 aria-hidden="true" />{" "}
            <strong>
              Amount charged: {money(confirmation.chargedCents, quote.currency)}{" "}
              {quote.currency}
            </strong>
          </p>
          <p className="confirmation-payment-note">
            This is a fictional portfolio demonstration. No payment was
            processed.
          </p>
        </section>
      </div>
      <section
        className="confirmation-discovery"
        aria-labelledby="confirmation-discovery-heading"
      >
        <h2 id="confirmation-discovery-heading">
          Discover What's Waiting for You
        </h2>
        <div className="confirmation-cards">
          {discoveries.map(
            ({ label, to, photo }) =>
              photo && (
                <Link key={to} to={to}>
                  <ResponsiveImage
                    {...propertyImage(
                      { ...photo, alt: "" },
                      "(width < 27rem) 42vw, (width < 48rem) 30vw, 28vw",
                    )}
                  />
                  <span>
                    {label}
                    <ArrowRight size={18} aria-hidden="true" />
                  </span>
                </Link>
              ),
          )}
        </div>
      </section>
      <div className="confirmation-actions">
        <Link className="action action--primary" to={paths.home}>
          Return to Homepage <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="action action--secondary"
          onClick={onStartNew}
        >
          Start a New Demo Reservation
        </button>
        <Link className="confirmation-contact" to={paths.contact}>
          Contact &amp; FAQ
        </Link>
      </div>
    </div>
  );
}
