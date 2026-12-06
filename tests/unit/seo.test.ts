import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRAND_ICON_SVG } from "@/components/og/brand-icon";
import { jsonLd, pageMetadata, truncate } from "@/lib/seo";

describe("truncate", () => {
  it("leaves short text alone and normalises whitespace", () => {
    expect(truncate("A  short\n text")).toBe("A short text");
  });

  it("cuts long text on a word boundary with an ellipsis", () => {
    const out = truncate("word ".repeat(60), 100);
    expect(out.length).toBeLessThanOrEqual(100);
    expect(out.endsWith("word…")).toBe(true);
  });
});

describe("pageMetadata", () => {
  it("sets canonical, Open Graph and Twitter fields with the static share image", () => {
    const meta = pageMetadata({ title: "T", description: "D", path: "/explore" });
    expect(meta.alternates?.canonical).toBe("/explore");
    expect(meta.openGraph).toMatchObject({ url: "/explore", siteName: "Litlas" });
    expect(JSON.stringify(meta.openGraph)).toContain("/opengraph-image.png");
    expect(JSON.stringify(meta.twitter)).toContain("/opengraph-image.png");
  });
});

describe("jsonLd", () => {
  it("escapes < so data can't close the script tag", () => {
    expect(jsonLd({ name: "</script>" }).__html).not.toContain("</script>");
  });
});

describe("brand icon", () => {
  it("matches app/icon.svg", () => {
    expect(BRAND_ICON_SVG).toBe(readFileSync("app/icon.svg", "utf8"));
  });
});
