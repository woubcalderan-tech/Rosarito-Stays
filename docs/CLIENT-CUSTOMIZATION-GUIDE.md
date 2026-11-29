# Customize a client property

Start from the stable frontend release and keep the Rosarito Stays portfolio separate. The client profile provides branding and public content. Booking and contact forms continue to simulate their workflows until a production integration is commissioned.

## Start a separate repository

Create an empty repository under the client's account or organization. Replace the example remote before running these commands.

```powershell
git clone --branch v1.0.0 --single-branch https://github.com/woubcalderan-tech/Rosarito-Stays.git harbor-house
cd harbor-house
git switch -c main
git remote rename origin template-upstream
git remote add origin https://github.com/CLIENT-ACCOUNT/harbor-house.git
npm.cmd ci
```

Use Node.js 24, the version used by the review workflow. Use `npm` on systems without `npm.cmd`. Check the remote before pushing the first client commit with `git push -u origin main`. The inherited GitHub Pages review workflow is for the fictional portfolio. Review or disable it in the client repository before running Actions there.

## Configure the client profile

Replace the neutral export in `src/config/standard-property.ts`. The full contract is `src/config/property.ts`. The following example retains required generic fields from the neutral profile and shows the fields to add or replace. The file paths, property facts, and rates are illustrative. Supply the named public assets before previewing this profile.

```ts
import { demoBooking } from "./demo-booking.ts";
import type { ClientPropertyConfig } from "./property.ts";

export const standardProperty: ClientPropertyConfig = {
  kind: "client",
  locale: "en-US",
  brand: {
    name: "Harbor House",
    subtitle: "Coastal Guest Suites",
    description: "Explore the guest suites at Harbor House.",
    logo: "/brand/logo.svg",
    favicon: "/brand/favicon.png",
  },
  location: {
    city: "Example City",
    region: "California",
    country: "United States",
    timezone: "America/Los_Angeles",
  },
  metadata: {
    siteUrl: "https://example.com/",
    allowIndexing: false,
  },
  home: {
    headline: ["Find your", "coastal retreat."],
    description: "Explore the guest suites in",
    hero: {
      id: "hero/home-desktop",
      mobileId: "hero/home-mobile",
      alt: "Guest suite terrace overlooking the harbor",
    },
    banner: {
      eyebrow: "Plan Your Stay",
      heading: "Explore Our Suites",
      description: "See the suites and try the simulated booking flow.",
    },
    discovery: {
      explore: { heading: "Explore the Area", action: "Explore the Area" },
      property: { heading: "Property Highlights", action: "View Details" },
      dining: { heading: "Dining", action: "Explore Dining" },
    },
  },
  contact: { verified: false, email: "stay@example.invalid" },
  suites: [
    {
      id: "harbor",
      slug: "harbor-suite",
      name: "Harbor Suite",
      summary: "A one-bedroom suite with a harbor-facing balcony.",
      maximumGuests: 2,
      bedrooms: 1,
      amenities: [{ id: "balcony", label: "Private Balcony" }],
      details: {
        bathrooms: 1,
        nightlyRate: { amount: 175, currency: "USD" },
      },
      gallery: [
        {
          id: "suites/harbor-living",
          alt: "Harbor Suite living area and balcony doors",
        },
      ],
      featured: { order: 1 },
    },
  ],
  initialFeaturedSuiteId: "harbor",
  guestPolicies: {
    status: "verified",
    checkInFrom: "15:00",
    checkOutBy: "11:00",
    pets: "on-request",
  },
  booking: {
    ...demoBooking,
    guestCounts: [1, 2],
    guestIntro: "Tell us a little about yourself before reviewing your stay.",
    suitePhotoIds: { harbor: "suites/harbor-living" },
  },
  photos: {
    directory: "images/property",
    variants: {
      "hero/home-desktop": [
        [640, 360],
        [1600, 900],
      ],
      "hero/home-mobile": [
        [540, 960],
        [900, 1600],
      ],
      "suites/harbor-living": [
        [640, 400],
        [1440, 900],
      ],
    },
  },
};
```

The example's `verified` policy flag describes the intended state after verification. Confirm the actual policies before using it. Use standard currency codes. The demo estimate uses whole cents and does no currency conversion, so choose one supported two-decimal currency per property and verify the rendered formatting.

## Finish the property setup

1. Put the approved logo and favicon in `public/brand/`. The brand component keeps the property name and subtitle as text. Preview the logo legibility and proportions in the shared header and footer.
2. Set an IANA timezone for the property's physical location. Booking evaluates its “today” and check-in dates in that timezone. Give suites stable IDs and unique slugs. The route is `/accommodations/:slug`. Supply capacity, bedrooms, bathrooms, summaries, rate and currency for bookable entries. Use supported amenity IDs from `src/config/property.ts`; use verified labels and include only available amenities.
3. Replace the example contact details with verified public channels. Set `contact.verified: true` on the client profile to enable verified contact actions. Add `contact.social` only for approved HTTPS URLs under `instagram`, `facebook`, and `youtube`. Leave unknown channels absent. Setting contact details does not connect the contact form.
4. Fill `guestPolicies` with verified rules and local `HH:mm` values. Use optional `propertyDetails`, `residence`, and `accommodations` for the corresponding page content. Keep the shared suite template in place.
5. Use the typed `destinationGuide` and `dining` blocks for verified local content. Use `src/config/rosarito-demo.ts` as a shape reference only. Omit unconfigured optional sections. The current guide route in `src/config/routes.ts` is `/explore-rosarito`; plan the client route and redirects if renaming it. Client maps need approved artwork or an approved provider and verified positions. The Rosarito schematic is limited to the fictional profile.
6. Put client WebPs under `public/images/property/` and declare their dimensions by catalog ID. Follow the [photography inventory and replacement workflow](PHOTO-REPLACEMENT-INVENTORY.md#client-photography-replacement-workflow). Replace illustrative photographs across all configured sections, including banner and booking image reuse.
7. Supply verified `legal.privacy` and `legal.terms`, each with a `description` and `paragraphs`. A client profile omits the portfolio-wide fictional-property disclosure. Keep the form and checkout simulation notices accurate for what the site actually does. Review `contactPage.form` text and the booking components before publishing a real property. The existing code does not expose a production booking mode or a switch to turn simulation into live services.
8. Use the verified HTTPS deployment root in `metadata.siteUrl`, with the subdirectory if one is used. An approved absolute HTTPS sharing image can go in `metadata.socialImage`. Leave `allowIndexing` false on staging. Enable it only when the client authorizes indexing on the verified public domain.

## Preview and check the client build

```powershell
npm.cmd run dev
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
node --test tests/*.test.mjs
npm.cmd run build
npm.cmd run preview -- --port 4173
```

The inherited development server uses the fictional profile. Its HMR preview is useful for template work; check client edits in the standard build at `http://127.0.0.1:4173/`. Rebuild after each change. If client HMR is needed in the separate repository, adjust the profile selection in `vite.config.ts` to use `standardProperty` during development and retain the separate review mode. `npm.cmd run build:review` is the fictional GitHub Pages build.

Check selected image candidates and their crops, direct suite links and reloads, every enabled menu and footer link, legal and contact content, keyboard and touch controls, and mobile and desktop layouts. Check that staging remains non-indexed and that all enabled simulations are labeled. Use the [delivery checklist](CLIENT-DELIVERY-CHECKLIST.md) and [hosting guide](CLIENT-DEPLOYMENT-GUIDE.md) to finish client setup.
