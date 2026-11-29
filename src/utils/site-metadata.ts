import type { PropertyConfig } from "../config/property.ts";

export function clientSiteUrl(profile: PropertyConfig) {
  if (profile.kind !== "client" || !profile.metadata?.siteUrl) return undefined;
  try {
    const url = new URL(profile.metadata.siteUrl);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      return undefined;
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    return url;
  } catch {
    return undefined;
  }
}
