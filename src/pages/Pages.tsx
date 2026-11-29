import type { ReactNode } from "react";
import { useParams } from "react-router";
import { paths, property, verifiedContact } from "../config/site";
import { en } from "../localization/en";
import { getSuite } from "../services/suites";
import { SuiteDetails } from "../suites/SuiteDetails";
import { ActionLink, Metadata, Section } from "../ui/Content";

export { HomePage } from "./HomePage";

export { AccommodationsPage } from "./AccommodationsPage";

export function SuitePage() {
  const suite = getSuite(useParams().slug);
  return suite ? (
    <SuiteDetails key={suite.id} suite={suite} />
  ) : (
    <NotFoundPage />
  );
}
export function ContactPage() {
  const { address, email, telephone } = property.contact ?? {};
  return (
    <PlaceholderPage title="Contact">
      {(address || email || telephone) && (
        <address>
          {address && <p>{address}</p>}
          {email && (
            <p>
              {verifiedContact ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : (
                email
              )}
            </p>
          )}
          {telephone && (
            <p>
              {verifiedContact ? (
                <a href={`tel:${telephone}`}>{telephone}</a>
              ) : (
                telephone
              )}
            </p>
          )}
        </address>
      )}
    </PlaceholderPage>
  );
}
export function PlaceholderPage({
  title,
  description = en.pending,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <Metadata title={title} description={description} />
      <Section labelledBy="page-title">
        <h1 id="page-title">{title}</h1>
        {children ?? <p>{description}</p>}
      </Section>
    </>
  );
}
export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const title = kind === "privacy" ? "Privacy Policy" : "Terms and Conditions";
  const copy = property.legal?.[kind];
  return (
    <PlaceholderPage
      title={title}
      description={
        copy?.description ?? "The property has not provided this policy."
      }
    >
      {copy?.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </PlaceholderPage>
  );
}

export function NotFoundPage() {
  return (
    <>
      <Metadata
        title="Page not found"
        description="This page could not be found."
        notFound
      />
      <Section labelledBy="not-found-title">
        <h1 id="not-found-title">Page not found</h1>
        <p>The page you are looking for could not be found.</p>
        <ActionLink to={paths.home} variant="secondary">
          Back to Home
        </ActionLink>
      </Section>
    </>
  );
}
