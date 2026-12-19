import { NextResponse, type NextRequest } from "next/server";
import { CSP_STRICT, contentSecurityPolicy } from "@/lib/security/csp";

/**
 * One job: when CSP_STRICT is on, mint a per-request nonce and send the
 * strict Content-Security-Policy with it. The value goes out twice, on the
 * response and back into the request headers as `x-nonce`, which is how
 * `app/layout.tsx` and Next's own script injection read it. Otherwise the
 * policy is a static header from next.config and this passes straight through.
 */
export function middleware(request: NextRequest) {
  if (!CSP_STRICT) return NextResponse.next();

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = contentSecurityPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", policy);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    // Everything except Next internals and static asset files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpe?g|gif|svg|webp|ico|txt|xml|webmanifest)$).*)",
  ],
};
