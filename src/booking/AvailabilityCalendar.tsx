import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useMobileViewport } from "../hooks/useMobileViewport";
import {
  dateKey,
  dateNumber,
  displayDate,
  displayMonth,
  monthShift,
  monthStart,
  weekday,
} from "./calendar-date";
import type { AvailabilityService, StayRules } from "./reservation";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function AvailabilityCalendar({
  suiteId,
  service,
  rules,
  checkIn,
  checkOut,
  choosingCheckout,
  validRange,
  onSelect,
}: {
  suiteId: string;
  service: AvailabilityService;
  rules: StayRules;
  checkIn: string;
  checkOut: string;
  choosingCheckout: boolean;
  validRange: boolean;
  onSelect: (date: string) => void;
}) {
  const earliest = dateNumber(rules.earliest)!;
  const latestArrival = dateNumber(rules.latestArrival)!;
  const latestDeparture = dateNumber(rules.latestDeparture)!;
  const start = dateNumber(checkIn);
  const end = dateNumber(checkOut);
  const firstMonth = monthStart(earliest);
  const lastMonth = monthStart(latestDeparture);
  const mobile = useMobileViewport();
  const monthCount = mobile ? 1 : 2;
  const lastView = Math.max(firstMonth, monthStart(lastMonth, 1 - monthCount));
  const [view, setView] = useState(() =>
    monthStart(
      start !== undefined && start >= earliest && start <= latestArrival
        ? start
        : earliest,
    ),
  );
  const month = Math.min(lastView, Math.max(firstMonth, view));
  const [cursor, setCursor] = useState(start ?? earliest);
  const nextView = monthStart(month, monthCount);
  const focusDate = useRef<number | undefined>(undefined);
  const calendar = useRef<HTMLDivElement>(null);
  const visibleCursor =
    cursor >= month && cursor < nextView ? cursor : Math.max(month, earliest);

  useEffect(() => {
    if (focusDate.current === undefined) return;
    calendar.current
      ?.querySelector<HTMLButtonElement>(
        '[data-calendar-day="' + focusDate.current + '"]',
      )
      ?.focus();
    focusDate.current = undefined;
  }, [cursor, month]);

  function navigateDate(event: KeyboardEvent, date: number) {
    let target: number;
    switch (event.key) {
      case "ArrowLeft":
        target = date - 1;
        break;
      case "ArrowRight":
        target = date + 1;
        break;
      case "ArrowUp":
        target = date - 7;
        break;
      case "ArrowDown":
        target = date + 7;
        break;
      case "Home":
        target = date - weekday(date);
        break;
      case "End":
        target = date + 6 - weekday(date);
        break;
      case "PageUp":
        target = monthShift(date, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        target = monthShift(date, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    target = Math.min(latestDeparture, Math.max(firstMonth, target));
    if (target === date) return;
    focusDate.current = target;
    setCursor(target);
    if (target < month || target >= nextView) setView(monthStart(target));
  }

  return (
    <div className="booking-calendar" ref={calendar}>
      <p id="booking-calendar-help" className="sr-only">
        Use arrow keys to move by day or week. Page Up and Page Down change
        months. Hold Shift to change years.
      </p>
      <div className="booking-calendar-nav">
        <button
          type="button"
          aria-label="Previous month"
          disabled={month === firstMonth}
          onClick={() => setView(monthStart(month, -1))}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next month"
          disabled={month === lastView}
          onClick={() => setView(monthStart(month, 1))}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="booking-months">
        {Array.from({ length: monthCount }, (_, index) => {
          const first = monthStart(month, index);
          const length = monthStart(first, 1) - first;
          return (
            <section
              key={first}
              aria-label={displayMonth(first)}
              className="booking-month"
            >
              <h3 aria-live="polite">{displayMonth(first)}</h3>
              <div
                className="booking-date-grid"
                role="group"
                aria-label={displayMonth(first) + " dates"}
                aria-describedby="booking-calendar-help"
              >
                {days.map((day) => (
                  <span key={day} aria-hidden="true">
                    {day}
                  </span>
                ))}
                {Array.from({ length: weekday(first) }, (_, offset) => (
                  <span key={"space-" + offset} aria-hidden="true" />
                ))}
                {Array.from({ length }, (_, index) => {
                  const value = first + index;
                  const key = dateKey(value);
                  const unavailable =
                    service.firstUnavailableNight(suiteId, value, value + 1) !==
                    undefined;
                  const departure =
                    choosingCheckout && start !== undefined && value > start;
                  const past = value < earliest;
                  const disabled =
                    past ||
                    value > latestDeparture ||
                    (!departure && (value > latestArrival || unavailable));
                  const selected =
                    validRange &&
                    start !== undefined &&
                    end !== undefined &&
                    value >= start &&
                    value <= end;
                  const edge = value === start || (validRange && value === end);
                  const label =
                    displayDate(key) +
                    (past
                      ? ", past date"
                      : unavailable
                        ? departure
                          ? ", unavailable night, check-out only"
                          : ", unavailable night"
                        : "");
                  return (
                    <button
                      type="button"
                      key={key}
                      data-calendar-day={value}
                      aria-label={label}
                      tabIndex={value === visibleCursor ? 0 : -1}
                      aria-disabled={disabled}
                      aria-pressed={selected || edge}
                      data-unavailable={unavailable}
                      data-range={selected}
                      data-edge={edge}
                      onFocus={() => setCursor(value)}
                      onKeyDown={(event) => navigateDate(event, value)}
                      onClick={() => {
                        if (!disabled) onSelect(key);
                      }}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
