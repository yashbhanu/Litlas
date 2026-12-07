import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/db/proxy";
import { safeNextPath } from "@/lib/validation/auth";

/** Routes that need a signed-in user. Pages re-check on the server; this is the fast path. */
const PROTECTED_PREFIXES = ["/me", "/add", "/onboarding", "/settings", "/moderate"];

/** /book/<id> and /place/<id> take a UUID; anything else is a 404 before rendering. */
const ID_ROUTE = /^\/(book|place)\/([^/]+)\/?$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function proxy(request: NextRequest) {
  const idMatch = ID_ROUTE.exec(request.nextUrl.pathname);
  if (idMatch && !UUID.test(idMatch[2]!)) {
    // With Cache Components a page can't change its status once streaming starts, so
    // malformed ids get their 404 here. (Unknown but valid ids render not-found + noindex.)
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const { response, userId } = await updateSession(request);
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // Signed-in readers have nothing to do on /login: send them where they were headed.
  if (userId && (pathname === "/login" || pathname === "/login/")) {
    const target = new URL(safeNextPath(request.nextUrl.searchParams.get("next")), request.url);
    if (target.origin !== request.nextUrl.origin) target.href = new URL("/me", request.url).href;
    return withCookies(NextResponse.redirect(target), response);
  }

  if (isProtected && !userId) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(pathname + search)}`;
    return withCookies(NextResponse.redirect(loginUrl), response);
  }

  return response;
}

/** Copy refreshed/cleared auth cookies from the session response onto a redirect. */
function withCookies(redirect: NextResponse, session: NextResponse): NextResponse {
  for (const cookie of session.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  // Skip static assets and images; API routes are included so their sessions refresh too.
  matcher: [
    // Share images, icons and the manifest skip it too: crawlers fetch them with no session.
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|apple-icon|geo/|maplibre/|(?:.*/)?opengraph-image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
