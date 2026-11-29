# Deploy a customized client frontend

This guide applies to a future client site on Hostinger web hosting or equivalent static hosting. Verify the client's actual hosting plan, document root, DNS, HTTPS, and rewrite support before uploading. The Rosarito Stays review remains on GitHub Pages.

## Build and preview

Use Node.js 24 and the checked-in lockfile on the build machine. This frontend has no required environment variables. Edit the client profile in `src/config/standard-property.ts` and use the [customization guide](CLIENT-CUSTOMIZATION-GUIDE.md) for public configuration. Keep credentials out of the frontend and all `VITE_` variables.

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
node --test tests/*.test.mjs
npm.cmd run build
npm.cmd run preview -- --port 4173
```

Use `npm` outside Windows. Development serves the fictional profile by default. The standard production build uses the configured client profile and emits `dist/`. The review command `npm.cmd run build:review` emits `dist-review/` for the fictional Pages site under `/Rosarito-Stays/`. Use the contents of `dist/` for the client. Node.js runs the local build; the hosting account serves static files.

The standard build defaults to the domain root. If the client must deploy under a subdirectory such as `/stays/`, build and preview with a matching base:

```powershell
npm.cmd run build -- --base=/stays/
npm.cmd run preview -- --base=/stays/ --port 4173
```

Validate the subdirectory URL in preview and match it in the actual hosting location and `metadata.siteUrl`. Vite passes the base to React Router and the responsive photo resolver.

## Place the files and route navigation

1. Use the client-owned site and verify the assigned document root in the hosting dashboard. Back up any existing contents and server rules. In a file-based Hostinger plan, use File Manager or SFTP to upload the contents of `dist/` so `index.html`, `assets/`, and any configured public files are at that site's root or the chosen subdirectory. [Hostinger File Manager](https://www.hostinger.com/support/4548688-basic-actions-in-the-file-manager-in-hostinger/)
2. Configure history fallback so direct visits to `/accommodations/harbor-suite`, `/booking`, and other routes reach the app. For an Apache-compatible host, verify that `.htaccess` and `mod_rewrite` are supported. Merge an equivalent rule into the site's existing configuration. This is an example for the domain root. [Hostinger .htaccess guide](https://www.hostinger.com/support/1583307-how-to-create-an-htaccess-file-at-hostinger/) · [Apache rewrite documentation](https://httpd.apache.org/docs/current/en/rewrite/htaccess.html)

```apache
RewriteEngine On
RewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_URI} !\.[^/]+$
RewriteRule ^ index.html [L]
```

For a subdirectory, place the rule with that directory's `index.html`. Check the relative target and add the configured `RewriteBase` if required by the host's URL mapping. The rule leaves real files and directories intact and skips asset-like paths with extensions. For other providers, use their SPA history fallback. This fallback typically returns HTTP 200 for an unknown app URL even though React renders its Page not found view. If an HTTP 404 is required, use host-side route handling or pre-rendering and verify the actual status.

## Domain, HTTPS, and indexing

Connect the domain in the client's hosting account using its assigned DNS settings. Verify ownership when requested, check the apex and preferred hostname, and preserve existing mail records. Wait for DNS and certificate issuance, verify HTTPS on the preferred hostname, and check redirects from HTTP and any other hostnames. Follow the current dashboard instructions for those settings. [Hostinger domain pointing and verification](https://www.hostinger.com/support/1863967-how-to-point-a-domain-to-hostinger/)

Set `metadata.siteUrl` to the verified HTTPS deployment base. Use `metadata.allowIndexing: true` only after public launch approval and only in the client profile. Review rendered canonical tags, titles and descriptions, initial sharing metadata, and crawler directives on the deployed site. The review build stays `noindex, nofollow`. A per-route pre-render and a sitemap for verified client URLs require separate setup.

## Smoke test, update, and roll back

Check the homepage, a direct listing and suite link, enabled destination links, footer and legal links, and a deep-link refresh. Verify asset responses and image crops on desktop and mobile. Run the booking and contact flows using fictional input and confirm their current simulation messages. Verify the expected canonical and robots behavior in both the received HTML and rendered page.

For an update, record the approved source commit, repeat the clean install and checks, and keep a copy of the previous complete deployment with its host rules. Upload new hashed assets before updating `index.html` or use the host's versioned release mechanism. Refresh caches as needed and repeat the smoke test. Keep old hashed assets while older HTML may still be cached.

To roll back, restore the last known-good artifact or rebuild its recorded tag or commit in a separate checkout. Replace the example tag with the client's recorded deployment reference.

```powershell
git worktree add --detach ../harbor-house-rollback client-v1.0.0
cd ../harbor-house-rollback
npm.cmd ci
npm.cmd run build
```

Redeploy the matching `dist/` contents and restore the previous host rules where applicable. Check the live routes and record the rollback commit. Keep the client repository history intact.
