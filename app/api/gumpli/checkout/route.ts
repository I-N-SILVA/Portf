import { NextResponse, type NextRequest } from "next/server";
import { getGumpliPrice } from "@/lib/gumpli/pricing";
import { getStripe } from "@/lib/stripe/server";
import {
  GUMPLI_CURRENCY,
  GUMPLI_PRODUCT_NAME,
  GUMPLI_VERSION,
} from "@/lib/gumpli/checkout";
import { reportError } from "@/lib/observability/report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      {
        error:
          "Checkout is not configured yet. Please email Ian for early access.",
      },
      { status: 503 },
    );
  }

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    request.nextUrl.origin;

  try {
    const price = getGumpliPrice();
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      allow_promotion_codes: true,
      customer_creation: "if_required",
      line_items: [
        {
          price_data: {
            currency: GUMPLI_CURRENCY,
            unit_amount: price.pence,
            product_data: {
              name: GUMPLI_PRODUCT_NAME,
              description: `${price.isLaunch ? `One-time launch offer (${price.display})` : `One-time payment (${price.display})`}. Universal macOS 14+ DMG (${GUMPLI_VERSION}) + all future personal updates.`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        product: "gumpli-lifetime",
        version: GUMPLI_VERSION,
      },
      success_url: `${origin}/gumpli/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/gumpli#lifetime`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Unable to create checkout session." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    reportError(err, { source: "gumpli-checkout" });
    return NextResponse.json(
      { error: "Could not start checkout right now. Please try again." },
      { status: 500 },
    );
  }
}
