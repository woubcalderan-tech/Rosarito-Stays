# Rosarito Stays

Rosarito Stays is a **fictional premium vacation-rental demonstration** set in Rosarito, Baja California. It is Krinein Digital’s flagship web development portfolio project and a reusable hospitality frontend template. It has no live inventory and does not accept reservations or payments.

**Stable frontend release v1.0.0.** The site uses React, TypeScript, Vite, React Router, and Tailwind CSS. It includes a responsive homepage, suite listing and galleries, the Residence and Property Details pages, an interactive destination guide, Dining, Contact & FAQ, legal disclosures, and a four-stage booking simulation. [Open the published demonstration](https://woubcalderan-tech.github.io/Rosarito-Stays/).

## Getting started

Use Node.js 24 to match the GitHub Actions review workflow.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the local site](http://127.0.0.1:5173). Press Ctrl+C in the terminal to stop Vite. On other platforms, use `npm` in place of `npm.cmd`.

| Command                  | Purpose                                                      |
| ------------------------ | ------------------------------------------------------------ |
| `npm run typecheck`      | Strict TypeScript check                                      |
| `npm run lint`           | ESLint                                                       |
| `npm run format:check`   | Prettier verification                                        |
| `npm run format`         | Format project sources and documentation                     |
| `npm run build`          | Standard build in `dist/`, with the neutral template profile |
| `npm run preview`        | Serve the standard build locally                             |
| `npm run build:review`   | Build the GitHub Pages review in `dist-review/`              |
| `npm run preview:review` | Serve the review build locally under `/Rosarito-Stays/`      |

## Public review and client reuse

The [published review](https://woubcalderan-tech.github.io/Rosarito-Stays/) includes the approved desktop and mobile [Explore Rosarito guide](https://woubcalderan-tech.github.io/Rosarito-Stays/explore-rosarito/) in `v0.8.0-preview`. Its interactive SVG map connects five configured attraction cards and a fictional property marker with popups, zoom, panning, reset, and an expanded view. The guide uses AI-generated illustrations. The map positions are schematic and unsuitable for navigation. The [photography inventory](docs/PHOTO-REPLACEMENT-INVENTORY.md#e1-explore-rosarito-photography) records the six guide masters and 22 responsive WebPs.

The approved desktop and mobile [Dining page](https://woubcalderan-tech.github.io/Rosarito-Stays/dining/) is included in `v0.9.0-preview`. The Baja Culinary Journal uses a reusable Dining configuration for its featured lobster experience, four supporting cards, and private suite dining section. Five local PNG masters supply 17 new responsive WebPs, bringing the [review photography catalog](docs/PHOTO-REPLACEMENT-INVENTORY.md#d1-dining-photography) to 160 images. Culinary imagery is illustrative and restaurant operating information is unverified.

The approved desktop and mobile [Contact & FAQ page](https://woubcalderan-tech.github.io/Rosarito-Stays/contact/) is included in `v0.10.0-preview`. The form validates sample input in the browser, clears it after a valid simulation, and confirms that no message was sent or stored. FAQ answers reuse the centralized guest policies and suite amenities. Future message delivery requires a separate server implementation and verified contact details. The [configuration guide](docs/PROPERTY-CONFIGURATION.md#contact-and-faq-configuration) describes that boundary.

`v0.10.1-preview` updates the mobile [Property Details page](https://woubcalderan-tech.github.io/Rosarito-Stays/property-details/) with a compact full-width hero that uses the existing property photograph. The original introduction now sits over the photograph, directly above Property Amenities. The desktop layout is unchanged.

The approved [booking experience](https://woubcalderan-tech.github.io/Rosarito-Stays/booking/) is included in `v0.11.0-preview`. It offers per-suite simulated availability, date and occupancy validation, accommodation estimates, guest details, review, payment acknowledgment, and a copyable demonstration confirmation. All confirmations charge zero. Guest information and confirmations stay in memory and clear on reload. Desktop and mobile use the approved straight muted-olive dividers with centered diamonds.

The approved frontend audit and reusable template handoff complete the frontend project. Production backend development is deferred until an actual client requires it. See the [project roadmap](docs/PROJECT-ROADMAP.md) for scope and the [configuration guide](docs/PROPERTY-CONFIGURATION.md#booking-availability-and-pricing) for service boundaries.

Local development and the explicit Pages review build show the site-wide disclosure. The standard build selects the neutral profile and excludes fictional content, imagery, and policies. The manual review deployment uses `noindex, nofollow`. The dedicated Residence gallery remains deferred.

Use a separate project configuration and deployment for each future client. The client supplies verified property content, contact details, and licensed photographs. The portfolio demo stays isolated from client data and services.

[Property configuration](docs/PROPERTY-CONFIGURATION.md) · [Architecture](docs/ARCHITECTURE.md) · [Conversion audit](docs/PORTFOLIO-TEMPLATE-AUDIT.md) · [Fictional photography inventory](docs/PHOTO-REPLACEMENT-INVENTORY.md) · [Design system](docs/DESIGN-SYSTEM.md) · [Roadmap](docs/PROJECT-ROADMAP.md)

## Client handoff documentation

- [Client customization guide](docs/CLIENT-CUSTOMIZATION-GUIDE.md) covers a separate client repository, property configuration, and validation.
- [Client deployment guide](docs/CLIENT-DEPLOYMENT-GUIDE.md) covers building, static hosting, routing, HTTPS, and rollback.
- [Backend integration guide](docs/BACKEND-INTEGRATION-GUIDE.md) maps the current service boundaries to future production requirements.
- [Client delivery checklist](docs/CLIENT-DELIVERY-CHECKLIST.md) separates informational website acceptance from production direct booking.

The standard build reads `src/config/standard-property.ts` for branding, location, photos, suites, policies, contact details, local content, and metadata. Development and review use `src/config/rosarito-demo.ts`. Availability, checkout and contact submissions remain simulated. Guest drafts and confirmations stay in browser memory. Production inventory, payments, delivery, administrator tools and calendar sync are deferred. The audit used representative accessibility and security checks.

## Learning notes

Every future development handoff includes a brief **Learning notes** section covering:

- What changed and which programming concepts it uses.
- The relevant files and how the components, data, and services work together.
- One or two topics to study and a small way to verify the behavior locally.
