import { BookOpenIcon, ExternalLinkIcon, TabletSmartphoneIcon } from "lucide-react";
import { headers } from "next/headers";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { amazonBuyLinks, parseAssociateTags } from "@/lib/books/buy-links";
import { getServerEnv } from "@/lib/env.server";
import { cn } from "@/lib/utils";

const linkClass = cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5");

/**
 * "Get this book": Amazon print and Kindle searches on the visitor's local store (country
 * from Vercel's x-vercel-ip-country header; amazon.com elsewhere and in development).
 * Reads request headers, so render it inside <Suspense> with <BuyLinksSkeleton />.
 */
export async function BuyLinks({ book }: { book: { title: string; authors: string[] } }) {
  const country = (await headers()).get("x-vercel-ip-country");
  const links = amazonBuyLinks(
    book,
    country,
    parseAssociateTags(getServerEnv().AMAZON_ASSOCIATE_TAGS),
  );
  // Paid links: tell search engines (sponsored) and don't leak the referrer.
  const rel = links.affiliate ? "sponsored noopener noreferrer" : "nofollow noopener noreferrer";

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">Get this book</p>
      <div className="flex flex-wrap gap-2">
        <a href={links.print} target="_blank" rel={rel} className={linkClass}>
          <BookOpenIcon aria-hidden />
          Paperback / Hardcover
          <span className="sr-only"> on {links.store} (opens in a new tab)</span>
        </a>
        <a href={links.kindle} target="_blank" rel={rel} className={linkClass}>
          <TabletSmartphoneIcon aria-hidden />
          Kindle
          <span className="sr-only"> on {links.store} (opens in a new tab)</span>
        </a>
      </div>
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <ExternalLinkIcon aria-hidden className="size-3" />
        On {links.store}
        {links.affiliate ? ". As an Amazon Associate we earn from qualifying purchases." : null}
      </p>
    </div>
  );
}

/** Same footprint as <BuyLinks /> while the request headers load. */
export function BuyLinksSkeleton() {
  return (
    <div className="space-y-1.5" aria-hidden>
      <Skeleton className="h-4 w-24" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <Skeleton className="h-4 w-28" />
    </div>
  );
}
