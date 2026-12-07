/**
 * Amazon buy links for a book: a print search (paperback/hardcover) and a Kindle search,
 * on the visitor's local Amazon store. We have no ISBNs, so links search by title and first
 * author within the Books / Kindle departments. Pure: the country and affiliate tags are
 * passed in (see components/books/buy-links.tsx).
 */

/** ISO country → Amazon storefront domain. Countries without a store use amazon.com. */
const AMAZON_STORES: Record<string, string> = {
  US: "amazon.com",
  CA: "amazon.ca",
  MX: "amazon.com.mx",
  BR: "amazon.com.br",
  GB: "amazon.co.uk",
  IE: "amazon.co.uk",
  DE: "amazon.de",
  AT: "amazon.de",
  CH: "amazon.de",
  FR: "amazon.fr",
  BE: "amazon.com.be",
  NL: "amazon.nl",
  IT: "amazon.it",
  ES: "amazon.es",
  SE: "amazon.se",
  PL: "amazon.pl",
  TR: "amazon.com.tr",
  AE: "amazon.ae",
  SA: "amazon.sa",
  EG: "amazon.eg",
  IN: "amazon.in",
  JP: "amazon.co.jp",
  SG: "amazon.sg",
  AU: "amazon.com.au",
  NZ: "amazon.com.au",
};

export const DEFAULT_AMAZON_STORE = "amazon.com";

export function amazonStore(countryCode: string | null | undefined): string {
  return (countryCode && AMAZON_STORES[countryCode.toUpperCase()]) || DEFAULT_AMAZON_STORE;
}

/**
 * Parse affiliate tags from "amazon.in=mytag-21,amazon.com=mytag-20" (one Amazon Associates
 * account per store). Malformed entries are ignored.
 */
export function parseAssociateTags(value: string | undefined): Record<string, string> {
  const tags: Record<string, string> = {};
  for (const entry of (value ?? "").split(",")) {
    const [store, tag] = entry.split("=").map((part) => part.trim());
    if (store && tag && /^amazon\.[a-z.]+$/.test(store) && /^[\w-]+$/.test(tag)) {
      tags[store] = tag;
    }
  }
  return tags;
}

export interface BuyLinks {
  /** e.g. "amazon.in" */
  store: string;
  print: string;
  kindle: string;
  /** True when the links carry an affiliate tag (needs a disclosure). */
  affiliate: boolean;
}

export function amazonBuyLinks(
  book: { title: string; authors: string[] },
  countryCode: string | null | undefined,
  associateTags: Record<string, string> = {},
): BuyLinks {
  const store = amazonStore(countryCode);
  const tag = associateTags[store];
  const query = [book.title, book.authors[0]].filter(Boolean).join(" ");
  const link = (department: "stripbooks" | "digital-text") => {
    const params = new URLSearchParams({ k: query, i: department });
    if (tag) params.set("tag", tag);
    return `https://www.${store}/s?${params}`;
  };
  return {
    store,
    print: link("stripbooks"),
    kindle: link("digital-text"),
    affiliate: Boolean(tag),
  };
}
