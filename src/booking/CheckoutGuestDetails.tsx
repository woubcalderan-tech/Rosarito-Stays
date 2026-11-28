import { ArrowLeft, ArrowRight, Info, Pencil } from "lucide-react";
import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { property } from "../config/site";
import { PolicyTime } from "../ui/PolicyTime";
import { CheckoutIntro } from "./CheckoutIntro";
import { ReservationPricing, ReservationStay } from "./BookingSummary";
import type { ReservationSnapshot } from "./BookingSummary";
import type { CheckoutStage } from "./checkout-stage";
import {
  callingCodes,
  guestLimits,
  regionOptions,
  validateGuest,
} from "./guest-details";
import type { CheckoutGuest, GuestField } from "./guest-details";

const information = [
  [
    "firstName",
    "First Name",
    "given-name",
    "text",
    "Enter your first name",
    guestLimits.name,
  ],
  [
    "lastName",
    "Last Name",
    "family-name",
    "text",
    "Enter your last name",
    guestLimits.name,
  ],
  [
    "email",
    "Email Address",
    "email",
    "email",
    "guest@example.com",
    guestLimits.email,
  ],
] as const;

function Field({
  field,
  label,
  error,
  required,
  children,
}: {
  field: GuestField;
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={"checkout-field checkout-field--" + field}>
      <label htmlFor={"guest-" + field}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <p id={"guest-error-" + field} className="checkout-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutGuestDetails({
  guest,
  stay,
  onChange,
  onContinue,
  onStage,
}: {
  guest: CheckoutGuest;
  stay: ReservationSnapshot;
  onChange: (field: GuestField, value: string) => void;
  onContinue: () => void;
  onStage: (stage: CheckoutStage) => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const issues = submitted ? validateGuest(guest) : {};
  const timeZone = property.location?.timezone;
  const checkInFrom = property.guestPolicies?.checkInFrom;

  function fieldProps(field: GuestField) {
    return {
      id: "guest-" + field,
      value: guest[field],
      "aria-invalid": issues[field] ? true : undefined,
      "aria-describedby": issues[field] ? "guest-error-" + field : undefined,
      onChange: (
        event: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
      ) => onChange(field, event.target.value),
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const first = Object.keys(validateGuest(guest))[0];
    if (first) {
      setSubmitted(true);
      // Wait for the inline description to be present before moving focus.
      requestAnimationFrame(() =>
        form.current?.querySelector<HTMLElement>("#guest-" + first)?.focus(),
      );
      return;
    }
    onContinue();
  }

  return (
    <>
      <CheckoutIntro stage="guest-details" onEdit={onStage} />
      <form
        ref={form}
        className="checkout-body checkout-body--guest"
        noValidate
        autoComplete="off"
        onSubmit={submit}
      >
        <div className="checkout-stay-panel checkout-card">
          <div className="checkout-card-title">
            <h2>Your Reservation</h2>
            <button
              type="button"
              className="checkout-edit"
              onClick={() => onStage("suite-dates")}
            >
              <Pencil size={14} /> Edit Stay
            </button>
          </div>
          <ReservationStay stay={stay} compactQuote={stay.quote} />
        </div>
        <div className="checkout-guest-form">
          <p className="checkout-notice">
            <Info size={18} aria-hidden="true" />
            <span>
              This reservation experience is simulated for portfolio purposes.
              Please do not enter real personal information.
            </span>
          </p>
          <section
            className="checkout-card"
            aria-labelledby="guest-information-heading"
          >
            <h2 id="guest-information-heading">Your Information</h2>
            <p>Please provide the contact details of the primary guest.</p>
            <div className="checkout-fields">
              {information.map(
                ([field, label, complete, type, placeholder, maxLength]) => (
                  <Field
                    key={field}
                    field={field}
                    label={label}
                    error={issues[field]}
                    required
                  >
                    <input
                      {...fieldProps(field)}
                      required
                      type={type}
                      autoComplete={complete}
                      placeholder={placeholder}
                      maxLength={maxLength}
                    />
                  </Field>
                ),
              )}
              <Field
                field="phone"
                label="Phone Number"
                error={issues.phone}
                required
              >
                <div className="checkout-phone">
                  <select
                    {...fieldProps("callingCode")}
                    aria-label="International calling code"
                  >
                    {callingCodes.map(([code, country]) => (
                      <option key={code} value={code}>
                        {code} · {country}
                      </option>
                    ))}
                    <option value="other">Other calling code</option>
                  </select>
                  <input
                    {...fieldProps("phone")}
                    required
                    type="tel"
                    autoComplete="tel-national"
                    placeholder={
                      guest.callingCode === "other"
                        ? "+ followed by calling code"
                        : "Enter your phone number"
                    }
                    maxLength={guestLimits.phone}
                  />
                </div>
              </Field>
              <Field
                field="region"
                label="Country or Region"
                error={issues.region}
                required
              >
                <select
                  {...fieldProps("region")}
                  required
                  autoComplete="country"
                >
                  <option value="">Select your country or region</option>
                  {regionOptions.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>
          <section
            className="checkout-card checkout-preferences"
            aria-labelledby="guest-preferences-heading"
          >
            <h2 id="guest-preferences-heading">Make Your Stay Special</h2>
            <p>
              Let us know if there is anything we should know about your
              upcoming stay.
            </p>
            <div className="checkout-fields">
              <Field
                field="arrival"
                label="Estimated Arrival Time (Optional)"
                error={issues.arrival}
              >
                <input
                  {...fieldProps("arrival")}
                  type="time"
                  aria-describedby={
                    issues.arrival
                      ? "guest-error-arrival guest-arrival-context"
                      : "guest-arrival-context"
                  }
                />
                <p className="checkout-help" id="guest-arrival-context">
                  Property local time{timeZone ? " (" + timeZone + ")" : ""}.
                  {checkInFrom && (
                    <>
                      {" "}
                      Check-in is from <PolicyTime value={checkInFrom} />.
                    </>
                  )}
                </p>
              </Field>
              <Field
                field="requests"
                label="Special Requests (Optional)"
                error={issues.requests}
              >
                <textarea
                  {...fieldProps("requests")}
                  maxLength={guestLimits.requests}
                  rows={3}
                  placeholder="Add any preferences for your simulated stay."
                />
              </Field>
            </div>
            <p className="checkout-help">
              Special requests are subject to availability and cannot be
              guaranteed.
            </p>
          </section>
        </div>
        <section
          className="checkout-price-panel checkout-card"
          aria-label="Reservation pricing"
        >
          <ReservationPricing
            quote={stay.quote}
            nights={stay.nights}
            checkout
          />
        </section>
        <div className="checkout-actions">
          <button type="submit" className="action action--primary">
            Continue to Review &amp; Payment{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="checkout-back"
            onClick={() => onStage("suite-dates")}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to Suite &amp; Dates
          </button>
        </div>
      </form>
    </>
  );
}
