# Project roadmap

Rosarito Stays is a fictional hospitality demo, a development portfolio showcase, a reusable template, and a full-stack learning project. The approved homepage, existing routes, architecture, and Git history are the baseline.

| Phase                                 | Work and completion criteria                                                                                                                                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0. Conversion audit                   | Complete. Documented architecture and the legacy photo inventory.                                                                                                                                                 |
| 1. Fictional identity and photography | Complete in v0.3.0-preview. Approved desktop and mobile homepage, fictional photography, and site-wide disclosure.                                                                                                |
| 2. Reusable property configuration    | Complete in v0.4.0-preview. Typed property profiles now supply branding, content, suites, photography references, contact, and booking defaults. The demo and neutral standard build have separate profiles.      |
| 3. Portfolio content                  | Accommodations and Suite Details, The Residence, Property Details, Explore Rosarito, Dining, and Contact & FAQ are complete through v0.10.1-preview. Use clear fictional copy and skip unconfigured destinations. |
| 4. Complete booking experience        | Complete in v0.11.0-preview. Suite & Dates, Guest Details, Review & Payment, and Confirmation are simulations.                                                                                                    |
| F1. Final frontend audit              | Remaining. Review the approved customer-facing experience, accessibility, and frontend behavior.                                                                                                                  |
| F2. Reusable template preparation     | Remaining. Document verified client inputs, profile configuration, asset replacement, deployment, and handoff.                                                                                                    |

## Residence sequence

1. R1 — Residence Photography Preparation. Integrated into the shared responsive image catalog.
2. R2 — Desktop Residence Page. Visually approved.
3. R3 and R3.1 — Mobile Residence Page and Visual Corrections. Visually approved.
4. R4 — The Residence Final Validation and Release. Included in v0.6.0-preview.

The dedicated Residence Gallery page remains deferred.

## Final frontend polish backlog

- Review browser-dependent date placeholder localization.
- Review duplicate calendar icons in mobile date fields.
- Consider a clearer Private Balcony amenity icon.

Availability, reservations, and payments remain simulations in this release.

## Learning checkpoint

After every implementation task, report what changed, the concepts used, the relevant files, how data and control flow across them, and what to study next. Topics in sequence include typed configuration, responsive image selection, service boundaries, date-range validation, database transactions, authorization, and idempotent event handling.

## Property Details sequence

1. P1 — Photography Preparation and Configuration Audit. Completed with two PNG masters, eight responsive WebPs, existing photo reuse, and a shared guest policy configuration.
2. P2 — Desktop Property Details. Complete and visually approved.
3. P3 — Mobile Property Details. Complete and visually approved, including three shared facility cards and the expandable cream footer.
4. P4 — Final validation and release. Included in v0.7.0-preview.
5. Mobile hero polish. Visually approved and included in v0.10.1-preview, with the existing property photograph behind the introduction and Property Amenities immediately below.

The dedicated Residence gallery remains deferred.

## Explore Rosarito sequence

1. E1 — Photography and attraction configuration. Complete with six approved local masters, 22 responsive WebPs, five attraction records, and a distinct fictional property marker.
2. E2 — Interactive schematic map. Complete and approved with popups, zoom, pan, reset, expanded view, and keyboard and touch controls.
3. E3 — Desktop guide. Complete and visually approved with the corrected 12px hero-to-map gap.
4. E4 — Mobile guide. Complete and visually approved with stacked cards, an initially closed popup, the mobile booking shortcut, and the expandable footer.
5. E5 — Final validation and publication. Included in v0.8.0-preview.

## Dining sequence

1. D1 — Photography and configuration preparation. Complete with five approved local masters, 17 responsive WebPs, two approved Baja Culinary Journal references, and typed culinary experience records.
2. D2 — Desktop and mobile Dining page. Complete and visually approved with shared navigation, configured culinary records, and reused booking and footer components.
3. D3 — Final validation and publication. Included in v0.9.0-preview.

## Contact & FAQ sequence

1. C1 — Responsive Contact & FAQ page. Complete and visually approved on desktop and mobile, with reused photography, a simulated form, and centralized suite and guest policy answers.
2. C2 — Final validation and publication. Included in v0.10.0-preview.

## Booking sequence

1. B1 — Suite & Dates. Approved on desktop and mobile, including the responsive calendar, simulated availability, occupancy validation, and accommodation estimate.
2. B2 — Guest Details and Review & Payment. Approved with an in-memory guest form, protected progression, and a simulated payment acknowledgment.
3. B3 — Simulated Confirmation. Approved with a temporary confirmation snapshot, copyable reference, new reservation reset, and zero charge.
4. B4 — Approved final straight muted-olive dividers with centered diamonds, final validation, and publication in v0.11.0-preview.

The dedicated Residence gallery remains deferred.

## Production backend deferral

All planned customer-facing features are complete. Production backend development is deferred until an actual client requires it. Deferred scope includes a Supabase production database, real reservation creation and holds, server-authoritative availability and pricing, atomic double-booking prevention, administrator authentication and dashboard, real payment processing and webhooks, automated confirmation emails, and external booking-platform synchronization.
