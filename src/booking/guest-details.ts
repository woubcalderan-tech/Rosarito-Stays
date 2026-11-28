export const regions = (
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ " +
  "TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");

const regionNames = new Intl.DisplayNames("en", { type: "region" });

export function regionName(region: string) {
  return regions.includes(region) ? (regionNames.of(region) ?? region) : "";
}

export const regionOptions = regions
  .map((value) => ({ value, label: regionName(value) }))
  .sort((a, b) => a.label.localeCompare(b.label, "en"));

export const callingCodes = [
  ["+1", "US, Canada and other NANP regions"],
  ["+52", "Mexico"],
  ["+44", "United Kingdom"],
  ["+33", "France"],
  ["+49", "Germany"],
  ["+34", "Spain"],
  ["+39", "Italy"],
  ["+54", "Argentina"],
  ["+55", "Brazil"],
  ["+57", "Colombia"],
  ["+61", "Australia"],
  ["+64", "New Zealand"],
  ["+81", "Japan"],
  ["+82", "South Korea"],
  ["+86", "China"],
  ["+91", "India"],
  ["+27", "South Africa"],
] as const;

export const guestLimits = { name: 80, email: 254, phone: 42, requests: 500 };
export const blankGuest = {
  firstName: "",
  lastName: "",
  email: "",
  callingCode: "+1",
  phone: "",
  region: "",
  arrival: "",
  requests: "",
};

export type CheckoutGuest = typeof blankGuest;
export type GuestField = keyof CheckoutGuest;

export function internationalPhone(callingCode: string, phone: string) {
  const raw = phone.trim();
  if (!raw || raw.length > guestLimits.phone || !/^\+?[0-9 ().-]+$/.test(raw))
    return "";
  const digits = raw.replace(/\D/g, "");
  const explicit = raw.startsWith("+") || raw.startsWith("00");
  const selected = callingCodes.some(([code]) => code === callingCode);
  if (!explicit && !selected) return "";
  const number = raw.startsWith("00")
    ? digits.slice(2)
    : explicit
      ? digits
      : callingCode.slice(1) + digits;
  return /^[1-9]\d{6,14}$/.test(number) ? "+" + number : "";
}

export function validateGuest(guest: CheckoutGuest) {
  const issues: Partial<Record<GuestField, string>> = {};
  if (
    !guest.firstName.trim() ||
    guest.firstName.trim().length > guestLimits.name
  )
    issues.firstName = "Enter your first name (up to 80 characters).";
  if (!guest.lastName.trim() || guest.lastName.trim().length > guestLimits.name)
    issues.lastName = "Enter your last name (up to 80 characters).";
  const email = guest.email.trim();
  if (
    email.length > guestLimits.email ||
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)
  )
    issues.email = "Enter an email address like guest@example.com.";
  if (!internationalPhone(guest.callingCode, guest.phone))
    issues.phone =
      guest.callingCode === "other"
        ? "Enter the full international number beginning with + and the calling code."
        : "Enter a valid phone number, including the area code where applicable.";
  if (!regionName(guest.region))
    issues.region = "Choose your country or region.";
  if (guest.arrival && !/^([01]\d|2[0-3]):[0-5]\d$/.test(guest.arrival))
    issues.arrival = "Enter a valid local arrival time.";
  if (guest.requests.length > guestLimits.requests)
    issues.requests = "Keep special requests to 500 characters.";
  return issues;
}
