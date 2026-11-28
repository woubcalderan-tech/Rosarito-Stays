// UTC is used only to do arithmetic on civil dates, never as the property's clock.
const dayMs = 86_400_000;

export function dateNumber(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000"))
    return undefined;
  const stamp = Date.parse(value);
  if (
    !Number.isFinite(stamp) ||
    new Date(stamp).toISOString().slice(0, 10) !== value
  )
    return undefined;
  return stamp / dayMs;
}

export function dateKey(day: number) {
  return new Date(day * dayMs).toISOString().slice(0, 10);
}

export function propertyToday(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((type) => parts.find((part) => part.type === type)?.value)
    .join("-");
}

export function monthStart(day: number, offset = 0) {
  const date = new Date(day * dayMs);
  date.setUTCMonth(date.getUTCMonth() + offset, 1);
  return date.getTime() / dayMs;
}

export function monthShift(day: number, offset: number) {
  const start = monthStart(day, offset);
  const last = monthStart(start, 1) - 1;
  return Math.min(start + day - monthStart(day), last);
}

export function weekday(day: number) {
  return new Date(day * dayMs).getUTCDay();
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function displayDate(value: string) {
  const day = dateNumber(value);
  return day === undefined ? "" : dateFormat.format(day * dayMs);
}

export function displayMonth(day: number) {
  return monthFormat.format(day * dayMs);
}
