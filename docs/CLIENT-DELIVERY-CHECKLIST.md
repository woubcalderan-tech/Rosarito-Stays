# Krinein Digital client delivery checklist

Use the informational checklist for every hospitality frontend. Add the production direct-booking checklist when the contract includes real reservations or payments.

## Informational website

- [ ] Confirm the property requirements, target audience, content approvers, supported languages, and agreed scope.
- [ ] Obtain approved logo, favicon, brand name, and licensed property photography. Confirm crop, caption, alternative text, and delivery permissions.
- [ ] Verify suite names, slugs, descriptions, rates shown, currency, occupancy, rooms and amenities. Confirm the property timezone and check-in and checkout rules.
- [ ] Verify public contact details, destination and dining facts, and social URLs. Confirm what happens when visitors use any contact or booking CTA.
- [ ] Obtain client-approved privacy, cookie, accessibility and commercial disclosures as applicable. Review the actual services and relevant jurisdiction with the client.
- [ ] Obtain responsive visual approval and run functional checks on desktop, tablet, and mobile, including reloads, fallback routes, forms, galleries, dialogs and navigation.
- [ ] Check accessibility with representative keyboard, focus, labels, errors, headings, contrast, alt text, touch targets and reduced motion. Record coverage and unresolved findings.
- [ ] Verify metadata, canonical host, robots, sitemap if applicable, and the client's indexing decision. Keep staging non-indexable.
- [ ] Confirm client ownership and access to domain, DNS, hosting, source repository and third-party accounts. Remove obsolete temporary access.
- [ ] Verify the production build on the actual domain with HTTPS, routing, static assets, and post-deployment smoke checks. Record the deployed commit and known-good artifact.
- [ ] Hand over the source, approved assets, deployment instructions, configuration ownership, licenses, and change history. Document maintenance scope, update ownership and backups or rollback recovery.
- [ ] Record final client acceptance, handover date, and deferred items.

## Production direct booking

- [ ] Confirm approved pricing, availability, occupancy, booking windows, holds, fees, taxes, cancellation, refund and payment rules with the client.
- [ ] Verify authority for inventory and pricing, inventory conflict tests, atomic reservation creation, retry behavior, hold expiry and payment reconciliation.
- [ ] Verify admin authentication, property-scoped permissions, activity audit, and reservation management. Train operators and confirm support escalation.
- [ ] Verify payment provider and email delivery ownership, secret handling, signed webhooks, deduplication, confirmation and failure cases.
- [ ] Verify external calendar synchronization and conflicts where applicable. Document the source of truth and provider limitations.
- [ ] Exercise privacy and retention rules, monitoring, database backups, incident response, and a recovery drill.
- [ ] Obtain acceptance of the real booking workflow and its operational handover before enabling live actions.
