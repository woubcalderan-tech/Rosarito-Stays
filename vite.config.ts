import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { githubReview, reviewBase } from "./build/github-review.ts";
import type { PropertyConfig } from "./src/config/property.ts";
import { rosaritoDemo } from "./src/config/rosarito-demo.ts";
import { standardProperty } from "./src/config/standard-property.ts";
import { clientSiteUrl } from "./src/utils/site-metadata.ts";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default defineConfig(({ command, isPreview, mode }) => {
  const review = mode === "review";
  const profile: PropertyConfig =
    review || (command === "serve" && !isPreview)
      ? rosaritoDemo
      : standardProperty;
  const verifiedSite = clientSiteUrl(profile);
  const allowIndexing = Boolean(
    verifiedSite && profile.metadata?.allowIndexing,
  );
  return {
    base: review ? reviewBase : "/",
    build: { outDir: review ? "dist-review" : "dist" },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "rosarito-property-metadata",
        transformIndexHtml: {
          order: "pre",
          handler(html) {
            return {
              html: html
                .replace(
                  'content="noindex, nofollow"',
                  allowIndexing
                    ? 'content="index, follow"'
                    : 'content="noindex, nofollow"',
                )
                .replace(
                  '<html lang="en">',
                  () => `<html lang="${escapeHtml(profile.locale)}">`,
                )
                .replace(
                  "<title></title>",
                  () => `<title>${escapeHtml(profile.brand.name)}</title>`,
                ),
              tags: [
                {
                  tag: "meta",
                  attrs: {
                    name: "description",
                    content: profile.brand.description,
                  },
                },
                {
                  tag: "meta",
                  attrs: { property: "og:title", content: profile.brand.name },
                },
                {
                  tag: "meta",
                  attrs: {
                    property: "og:description",
                    content: profile.brand.description,
                  },
                },
                {
                  tag: "meta",
                  attrs: { property: "og:type", content: "website" },
                },
                ...(verifiedSite && profile.metadata?.socialImage
                  ? [
                      {
                        tag: "meta",
                        attrs: {
                          property: "og:image",
                          content: profile.metadata.socialImage,
                        },
                      },
                    ]
                  : []),
                ...(profile.brand.favicon
                  ? [
                      {
                        tag: "link",
                        attrs: { rel: "icon", href: profile.brand.favicon },
                      },
                    ]
                  : []),
              ],
            };
          },
        },
      },
      ...(review && command === "build"
        ? [githubReview(rosaritoDemo.suites)]
        : []),
    ],
    define: {
      __PROPERTY_CONFIG__: JSON.stringify(profile),
      __SHOW_PREVIEW_CONTENT__: profile.kind === "fictional-demo",
      __HAS_DESTINATION_GUIDE__:
        "destinationGuide" in profile && Boolean(profile.destinationGuide),
      __HAS_DINING__: "dining" in profile && Boolean(profile.dining),
      __HAS_CONTACT_PAGE__:
        "contactPage" in profile && Boolean(profile.contactPage),
    },
  };
});
