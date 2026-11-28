import { Check } from "lucide-react";
import { checkoutStages } from "./checkout-stage";
import type { CheckoutStage } from "./checkout-stage";

const labels = [
  "Suite & Dates",
  "Guest Details",
  "Review & Payment",
  "Confirmation",
];

export function BookingProgress({
  current,
  onEdit,
}: {
  current: CheckoutStage;
  onEdit?: (stage: CheckoutStage) => void;
}) {
  const step = checkoutStages.indexOf(current);
  return (
    <nav
      className={
        "booking-progress" + (step ? " booking-progress--checkout" : "")
      }
      aria-label="Booking progress"
    >
      <ol>
        {checkoutStages.map((stage, index) => {
          const done = index < step || current === "confirmation";
          const label = labels[index];
          const number = (
            <span aria-hidden="true">
              {done ? <Check size={16} /> : index + 1}
            </span>
          );
          return (
            <li
              key={stage}
              data-complete={done || undefined}
              aria-current={index === step ? "step" : undefined}
            >
              {done && onEdit ? (
                <button
                  type="button"
                  onClick={() => onEdit(stage)}
                  aria-label={label + ", completed, edit"}
                >
                  {number}
                  {label}
                  {done && <small className="sr-only"> completed</small>}
                </button>
              ) : (
                <>
                  {number}
                  {label}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
