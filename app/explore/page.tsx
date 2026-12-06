import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreView } from "@/components/explore/explore-view";
import { MapPageSkeleton } from "@/components/map/map-page-skeleton";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Explore books by place: a world map of novels",
  description:
    "Browse a world map of thousands of novels and other books, each pinned where its story is set. Zoom into any country or city to find books set there.",
  path: "/explore",
});

export default function ExplorePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* useSearchParams (deep links) needs a Suspense boundary. */}
      <Suspense fallback={<MapPageSkeleton label="Loading the map" />}>
        <ExploreView />
      </Suspense>
    </main>
  );
}
