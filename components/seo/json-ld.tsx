import { jsonLd } from "@/lib/seo";

/** Structured data (schema.org JSON-LD) for search engines. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />;
}
