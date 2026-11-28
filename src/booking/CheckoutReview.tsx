import { ArrowLeft, CreditCard, Info, Pencil, UserRound } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { paths } from "../config/site";
import { PolicyTime } from "../ui/PolicyTime";
import { CheckoutIntro } from "./CheckoutIntro";
import { ReservationPricing, ReservationStay } from "./BookingSummary";
import type { ReservationSnapshot } from "./BookingSummary";
import type { CheckoutStage } from "./checkout-stage";
import { internationalPhone, regionName } from "./guest-details";
import type { CheckoutGuest } from "./guest-details";

export function CheckoutReview({
  guest,
  stay,
  onStage,
  onComplete,
}: {
  guest: CheckoutGuest;
  stay: ReservationSnapshot;
  onStage: (stage: CheckoutStage) => void;
  onComplete: (paymentSelected: boolean, acknowledged: boolean) => string;
}) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [paymentSelected, setPaymentSelected] = useState(true);
  const [completionIssue, setCompletionIssue] = useState("");
  const { quote, nights } = stay;

  return (
    <>
      <CheckoutIntro stage="review-payment" onEdit={onStage} />
      <div className="checkout-body checkout-body--review">
        <div className="checkout-review-details">
          <section
            className="checkout-card checkout-review-stay"
            aria-labelledby="review-stay-heading"
          >
            <div className="checkout-card-title">
              <h2 id="review-stay-heading">Reservation Details</h2>
              <button
                type="button"
                className="checkout-edit"
                onClick={() => onStage("suite-dates")}
              >
                <Pencil size={14} /> Edit Stay
              </button>
            </div>
            <ReservationStay stay={stay} showPolicy />
          </section>
          <section
            className="checkout-card"
            aria-labelledby="review-guest-heading"
          >
            <div className="checkout-card-title">
              <h2 id="review-guest-heading">
                <UserRound aria-hidden="true" /> Guest Information
              </h2>
              <button
                type="button"
                className="checkout-edit"
                onClick={() => onStage("guest-details")}
              >
                <Pencil size={14} /> Edit Guest Details
              </button>
            </div>
            <dl className="checkout-guest-summary">
              <div>
                <dt>Primary guest</dt>
                <dd>
                  {guest.firstName.trim()} {guest.lastName.trim()}
                </dd>
              </div>
              <div>
                <dt>Email address</dt>
                <dd>{guest.email.trim()}</dd>
              </div>
              <div>
                <dt>Phone number</dt>
                <dd>{internationalPhone(guest.callingCode, guest.phone)}</dd>
              </div>
              <div>
                <dt>Country or region</dt>
                <dd>{regionName(guest.region)}</dd>
              </div>
              {guest.arrival && (
                <div>
                  <dt>Estimated arrival time</dt>
                  <dd>
                    <PolicyTime value={guest.arrival} /> (property local time)
                  </dd>
                </div>
              )}
              {guest.requests.trim() && (
                <div className="checkout-guest-requests">
                  <dt>Special requests</dt>
                  <dd>{guest.requests.trim()}</dd>
                </div>
              )}
            </dl>
          </section>
          <section
            className="checkout-card checkout-payment"
            aria-labelledby="payment-heading"
          >
            <h2 id="payment-heading">
              <CreditCard aria-hidden="true" /> Demonstration Payment
            </h2>
            <p>
              This is a demonstration only. No actual payment will be processed.
            </p>
            <label className="checkout-payment-option">
              <input
                type="radio"
                checked={paymentSelected}
                onChange={(event) => setPaymentSelected(event.target.checked)}
              />{" "}
              Simulated Payment (Demo Only)
            </label>
          </section>
        </div>
        <aside
          className="checkout-card checkout-review-summary"
          aria-labelledby="checkout-review-summary-heading"
        >
          <h2 id="checkout-review-summary-heading">Reservation Summary</h2>
          <ReservationStay stay={stay} />
          <ReservationPricing quote={quote} nights={nights} checkout />
          <p className="checkout-notice">
            <Info size={17} aria-hidden="true" /> No amount will be charged.
          </p>
        </aside>
        <div className="checkout-acknowledgment">
          <label>
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(event) => {
                setAcknowledged(event.target.checked);
                setCompletionIssue("");
              }}
            />
            <span>
              I understand that this is a demonstration reservation and that no
              actual booking or payment will be processed.
            </span>
          </label>
          <p>
            Read the{" "}
            <Link to={paths.terms} target="_blank" rel="noopener noreferrer">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link to={paths.privacy} target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </Link>{" "}
            (open in new tabs).
          </p>
        </div>
        <div className="checkout-actions">
          <button
            type="button"
            className="action action--primary"
            disabled={!paymentSelected || !acknowledged}
            onClick={() =>
              setCompletionIssue(onComplete(paymentSelected, acknowledged))
            }
          >
            Confirm Demo Reservation
          </button>
          <button
            type="button"
            className="checkout-back"
            onClick={() => onStage("guest-details")}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to Guest Details
          </button>
          <p className="checkout-confirmation-message" role="status">
            {completionIssue}
          </p>
        </div>
      </div>
    </>
  );
}
