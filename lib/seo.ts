import type { Metadata } from "next";

export const SITE_NAME = "Litlas";
export const SITE_TAGLINE = "Read around the world";
export const SITE_DESCRIPTION =
  "Log the books you read and see each one pinned where its story is set. Explore a world map of novels, find books set in any country or city, and count the countries you've read.";

/**
 * The public site origin, no trailing slash. NEXT_PUBLIC_SITE_URL wins; on Vercel without
 * it, the production domain; locally, localhost. Share previews (WhatsApp, Slack, X) need
 * absolute https image URLs, so this must be right in production.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** The static share image shown for every URL except reader profiles (app/opengraph-image.png). */
export const DEFAULT_OG_IMAGE = "/opengraph-image.png";

/**
 * Metadata for a public page: canonical URL plus matching Open Graph and Twitter fields.
 * Next merges `openGraph`/`twitter` shallowly (a page's object replaces the layout's), so
 * every page builds the full objects here, including the static share image (setting
 * `openGraph` drops the one inherited from the root). Reader profiles pass `image` to use
 * their generated map instead.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "profile" | "book" | "article";
  image?: string;
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Metadata for pages that shouldn't appear in search results (account, admin, auth). */
export const NO_INDEX: Metadata["robots"] = { index: false, follow: true };

/** Serialize JSON-LD for a <script> tag, escaping `<` so data can't close the tag. */
export function jsonLd(data: Record<string, unknown>): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Trim to a search-snippet-friendly length on a word boundary. */
export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}
