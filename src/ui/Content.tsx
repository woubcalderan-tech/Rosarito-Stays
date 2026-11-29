import type { ReactNode } from "react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { property } from "../config/site";
import { pageTitle } from "../utils/page-title";
import { clientSiteUrl } from "../utils/site-metadata";

const publicBase = clientSiteUrl(property);

export function Container({ children }: { children: ReactNode }) {
  return <div className="container-site">{children}</div>;
}
export function Section({
  children,
  className = "",
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  labelledBy: string;
}) {
  return (
    <section className={`section ${className}`} aria-labelledby={labelledBy}>
      <Container>{children}</Container>
    </section>
  );
}
export function ActionLink({
  to,
  children,
  variant = "primary",
}: {
  to: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link className={`action action--${variant}`} to={to}>
      {children}
    </Link>
  );
}
export function Metadata({
  title,
  description,
  notFound = false,
}: {
  title?: string;
  description: string;
  notFound?: boolean;
}) {
  const { pathname } = useLocation();
  const fullTitle = pageTitle(title);
  useEffect(() => {
    document.title = fullTitle;
    const update = (selector: string, value: string) =>
      document
        .querySelector<HTMLMetaElement>(selector)
        ?.setAttribute("content", value);
    update('meta[name="description"]', description);
    update('meta[property="og:title"]', fullTitle);
    update('meta[property="og:description"]', description);
    update(
      'meta[name="robots"]',
      !notFound && publicBase && property.metadata?.allowIndexing
        ? "index, follow"
        : "noindex, nofollow",
    );
  }, [description, fullTitle, notFound]);

  if (!publicBase || notFound) return null;
  const canonical = new URL(pathname.replace(/^\/+|\/+$/g, ""), publicBase)
    .href;
  return <link rel="canonical" href={canonical} />;
}
