# Architecture

Vite serves a React single-page app. React Router owns the route tree and the shared layout, including scroll restoration. The suite route resolves its slug against the local catalog and gives the resulting record to the shared detail template. Unknown slugs and unmatched URLs render a 404 page.

| Directory                             | Responsibility                                                   |
| ------------------------------------- | ---------------------------------------------------------------- |
| `src/pages`, `src/layout`             | Route-level views and site shell                                 |
| `src/ui`, `src/styles`                | Common components, responsive images, and Tailwind design tokens |
| `src/suites`, `src/booking`           | Suite cards and detail template, booking entry point             |
| `src/config`, `src/data`, `src/types` | Site settings, local catalog, and content contracts              |
| `src/services`, `src/localization`    | Catalog access and initial English labels                        |
| `src/hooks`, `src/utils`              | Route focus and title formatting                                 |
| `src/assets/images`, `public`         | Approved web image destination and static files                  |

The catalog supplies suite data. The booking demo keeps guest drafts and confirmation snapshots in memory and uses deterministic availability and integer-cent estimates. A future client project supplies verified content, configuration, and production services. See the [portfolio and template audit](PORTFOLIO-TEMPLATE-AUDIT.md) for release-readiness findings.

The review and neutral builds send `noindex, nofollow` in the static HTML. The bundled robots file permits crawling so accessible crawlers can see the directive. A host applies robots rules from its origin root. Future production hosting needs SPA fallback for deep links, an intentional HTTP 404 strategy, and a separate indexing decision. See [Google Search Central's guidance on noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

## Shared navigation and footer

The desktop disclosures, mobile menu, and shared footer use the groups in `src/config/site.ts`. Configured destinations link directly. The Residence uses `/the-residence`. The footer's unconfigured Instagram, Facebook, and YouTube SVGs are non-interactive in the fictional review, and the neutral profile omits them. The local Simple Icons copies are attributed in `src/assets/brand/social/LICENSE.txt`. The marks belong to their respective owners.

Homepage discovery cards share the destination records used by the navigation. Explore Rosarito, Property Highlights, and Dining link to their configured pages. Profiles without an optional destination retain its non-interactive state. The dedicated Residence gallery remains deferred.

## Property profiles and fictional photography

The homepage image manifest uses the shared variant catalog in `src/assets/images/demo-photo-variants.ts`. The fictional profile references the variant IDs and the Vite review plugin emits the catalogued WebPs. Local development reads the same files from source paths. The standard build selects the neutral profile, which carries no fictional imagery or suite copy. The fictional disclosure appears after the footer on demo routes. See [property configuration](PROPERTY-CONFIGURATION.md) for the profile contract and the [photography inventory](PHOTO-REPLACEMENT-INVENTORY.md) for asset delivery details.
