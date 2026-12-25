import { NextResponse, type NextRequest } from "next/server";
import { verifyGumpliDownloadToken } from "@/lib/gumpli/checkout";
import { scheduleDownloadStart } from "@/lib/gumpli/download-ledger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const payload = verifyGumpliDownloadToken(token);

  if (!payload) {
    return NextResponse.json(
      {
        error:
          "This download link has expired or is invalid. Return to your checkout receipt or email support.",
      },
      { status: 403 },
    );
  }

  const dmgUrl = process.env.GUMPLI_DMG_URL;
  if (!dmgUrl) {
    return NextResponse.json(
      {
        error:
          "The DMG download URL is not configured yet. Please email Ian with your licence code to receive the installer.",
      },
      { status: 503 },
    );
  }

  const response = NextResponse.redirect(dmgUrl, 302);
  response.headers.set("Cache-Control", "no-store");
  scheduleDownloadStart(payload.sid, request.method, request.headers);
  return response;
}
