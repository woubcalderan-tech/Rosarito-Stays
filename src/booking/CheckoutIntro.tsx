import { propertyImage } from "../assets/images/homepage";
import { property } from "../config/site";
import { Metadata } from "../ui/Content";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { BookingProgress } from "./BookingProgress";
import type { CheckoutStage } from "./checkout-stage";

export function CheckoutIntro({
  stage,
  onEdit,
}: {
  stage: "guest-details" | "review-payment";
  onEdit: (stage: CheckoutStage) => void;
}) {
  const guest = stage === "guest-details";
  const heading = guest ? "Guest Details" : "Review & Payment";
  const description = guest
    ? (property.booking.guestIntro ??
      "Tell us a little about yourself so we can prepare for your stay.")
    : "Review your reservation details before completing your booking.";
  const hero =
    guest &&
    property.booking.hero &&
    propertyImage(property.booking.hero, "100vw");
  return (
    <div
      className={
        "checkout-intro checkout-intro--" + (guest ? "guest" : "review")
      }
    >
      <Metadata title={heading} description={description} />
      {hero && <ResponsiveImage {...hero} priority />}
      <div className="checkout-intro-inner">
        <div className="checkout-intro-copy">
          {property.booking.heroEyebrow && (
            <p className="eyebrow">{property.booking.heroEyebrow}</p>
          )}
          <h1 id="booking-title" tabIndex={-1}>
            {heading}
          </h1>
          <p>{description}</p>
        </div>
        <BookingProgress current={stage} onEdit={onEdit} />
      </div>
    </div>
  );
}
