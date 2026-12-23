import { NextResponse, type NextRequest } from "next/server";
import { isLocale, negotiateLocale } from "@/lib/i18n";
import { contentSecurityPolicy } from "@/lib/security";

export function proxy(request: NextRequest) {
  const policy = contentSecurityPolicy(btoa(crypto.randomUUID()), process.env.NODE_ENV === "development");

  if (request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${negotiateLocale(request.headers.get("accept-language"))}`;
    const redirect = NextResponse.redirect(url, 307);
    redirect.headers.set("Vary", "Accept-Language");
    redirect.headers.set("Content-Security-Policy", policy);
    return redirect;
  }

  // The page reads the one-time code from the request and puts it on its own scripts.
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const known = isLocale(request.nextUrl.pathname.split("/")[1] ?? "");
  // An unknown language goes to an address that has no route, which shows the shared 404 page.
  const response = known
    ? NextResponse.next({ request: { headers } })
    : NextResponse.rewrite(new URL("/en/not/found", request.url), { request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = { matcher: "/((?!api/|_next/static|_next/image|.*\\.[a-z0-9]+$).*)" };
