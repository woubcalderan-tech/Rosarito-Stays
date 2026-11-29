import assert from "node:assert/strict";
import test from "node:test";
import { clientSiteUrl } from "../src/utils/site-metadata.ts";

test("preview and neutral profiles cannot opt in to client metadata", () => {
  const metadata = {
    siteUrl: "https://example.com/stays",
    allowIndexing: true,
  };
  assert.equal(clientSiteUrl({ kind: "fictional-demo", metadata }), undefined);
  assert.equal(clientSiteUrl({ kind: "template", metadata }), undefined);
});

test("client metadata requires a clean HTTPS site base and keeps its path", () => {
  assert.equal(clientSiteUrl({ kind: "client" }), undefined);
  for (const siteUrl of [
    "http://example.com/stays",
    "https://user:password@example.com/stays",
    "https://example.com/stays?test=1",
    "https://example.com/stays#preview",
  ]) {
    assert.equal(
      clientSiteUrl({ kind: "client", metadata: { siteUrl } }),
      undefined,
    );
  }
  assert.equal(
    clientSiteUrl({
      kind: "client",
      metadata: { siteUrl: "https://example.com/stays" },
    }).href,
    "https://example.com/stays/",
  );
});
