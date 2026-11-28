import {
  BedDouble,
  Check,
  CookingPot,
  ShowerHead,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router";
import { propertyImage } from "../assets/images/homepage";
import { property, suitePath } from "../config/site";
import type { Suite } from "../types/content";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { accommodationPricing } from "./reservation";

export function money(cents: number, currency: string, compact = false) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: compact ? 0 : 2,
  }).format(cents / 100);
}

export function BookingSuiteImage({
  suite,
  sizes,
}: {
  suite: Suite;
  sizes: string;
}) {
  const id = property.booking.suitePhotoIds?.[suite.id];
  const preferred = property.suites
    .find((entry) => entry.id === suite.id)
    ?.gallery?.find((entry) => entry.id === id);
  const photo = preferred
    ? { ...propertyImage(preferred, sizes), position: preferred.position }
    : (suite.images?.[0] ?? suite.featured?.photo?.image);
  if (!photo) return null;
  return (
    <div
      className="booking-suite-image"
      style={
        {
          "--booking-photo-position": photo.position ?? "center",
        } as React.CSSProperties
      }
    >
      <ResponsiveImage {...photo} sizes={sizes} />
    </div>
  );
}

export function SuiteFacts({ suite }: { suite: Suite }) {
  const bathrooms = suite.details?.bathrooms;
  const amenity = suite.amenities?.find(
    ({ id }) => id === "kitchen" || id === "terrace",
  );
  return (
    <ul className="booking-suite-facts">
      {suite.maximumGuests && (
        <li>
          <UsersRound />
          Up to {suite.maximumGuests} guests
        </li>
      )}
      {suite.bedrooms !== undefined && (
        <li>
          <BedDouble />
          {suite.bedrooms} {suite.bedrooms === 1 ? "bedroom" : "bedrooms"}
        </li>
      )}
      {bathrooms !== undefined && (
        <li>
          <ShowerHead />
          {bathrooms} {bathrooms === 1 ? "bathroom" : "bathrooms"}
        </li>
      )}
      {amenity && (
        <li>
          <CookingPot />
          {amenity.label}
        </li>
      )}
    </ul>
  );
}

export function BookingSuites({
  suites,
  selected,
  onSelect,
}: {
  suites: readonly Suite[];
  selected?: Suite;
  onSelect: (slug: string) => void;
}) {
  return (
    <section
      className="booking-column booking-suites booking-divider"
      aria-labelledby="booking-suites-heading"
    >
      <div className="booking-column-heading">
        <span aria-hidden="true">1</span>
        <div>
          <h2 id="booking-suites-heading">Choose Your Suite</h2>
          <p>Select the suite you’d like to book.</p>
        </div>
      </div>
      <div
        role="group"
        aria-labelledby="booking-suites-heading"
        className="booking-suite-list"
      >
        {suites.map((suite) => {
          const rate = suite.details?.nightlyRate;
          const quote = rate && accommodationPricing.estimate(rate, 1);
          const active = selected?.slug === suite.slug;
          return (
            <article
              key={suite.id}
              className="booking-suite-option"
              data-selected={active}
            >
              <BookingSuiteImage
                suite={suite}
                sizes="(width < 48rem) 32vw, 12rem"
              />
              <div className="booking-suite-copy">
                <h3>{suite.name}</h3>
                <SuiteFacts suite={suite} />
                <Link
                  to={suitePath(suite.slug)}
                  aria-label={"View Suite: " + suite.name}
                >
                  View Suite
                </Link>
              </div>
              <div className="booking-suite-choice">
                {quote && (
                  <p>
                    <strong>
                      {money(quote.nightlyCents, quote.currency, true)}
                    </strong>
                    <span>{quote.currency} / night</span>
                  </p>
                )}
                <button
                  type="button"
                  aria-label={"Select " + suite.name}
                  aria-pressed={active}
                  onClick={() => onSelect(suite.slug)}
                >
                  {active && <Check aria-hidden="true" />}{" "}
                  {active ? "Selected" : "Select"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
