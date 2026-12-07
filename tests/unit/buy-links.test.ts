import { describe, expect, it } from "vitest";
import { amazonBuyLinks, amazonStore, parseAssociateTags } from "@/lib/books/buy-links";

const book = { title: "The God of Small Things", authors: ["Arundhati Roy", "Someone Else"] };

describe("amazonStore", () => {
  it("picks the visitor's local store", () => {
    expect(amazonStore("IN")).toBe("amazon.in");
    expect(amazonStore("gb")).toBe("amazon.co.uk");
    expect(amazonStore("NZ")).toBe("amazon.com.au");
  });

  it("falls back to amazon.com for unknown or missing countries", () => {
    expect(amazonStore("KE")).toBe("amazon.com");
    expect(amazonStore(null)).toBe("amazon.com");
  });
});

describe("amazonBuyLinks", () => {
  it("searches by title and first author in the Books and Kindle departments", () => {
    const links = amazonBuyLinks(book, "IN");
    const print = new URL(links.print);
    const kindle = new URL(links.kindle);
    expect(print.host).toBe("www.amazon.in");
    expect(print.pathname).toBe("/s");
    expect(print.searchParams.get("k")).toBe("The God of Small Things Arundhati Roy");
    expect(print.searchParams.get("i")).toBe("stripbooks");
    expect(kindle.searchParams.get("i")).toBe("digital-text");
    expect(print.searchParams.has("tag")).toBe(false);
    expect(links.affiliate).toBe(false);
  });

  it("works without an author", () => {
    const links = amazonBuyLinks({ title: "Beowulf", authors: [] }, "US");
    expect(new URL(links.print).searchParams.get("k")).toBe("Beowulf");
  });

  it("adds the affiliate tag for that store only", () => {
    const tags = parseAssociateTags("amazon.in=lit-21, amazon.com = lit-20");
    expect(new URL(amazonBuyLinks(book, "IN", tags).kindle).searchParams.get("tag")).toBe("lit-21");
    expect(amazonBuyLinks(book, "US", tags).affiliate).toBe(true);
    expect(amazonBuyLinks(book, "DE", tags).affiliate).toBe(false);
  });
});

describe("parseAssociateTags", () => {
  it("ignores empty and malformed entries", () => {
    expect(parseAssociateTags(undefined)).toEqual({});
    expect(parseAssociateTags("nonsense,amazon.in=,=tag,example.com=x,amazon.in=ok-21")).toEqual({
      "amazon.in": "ok-21",
    });
  });
});
