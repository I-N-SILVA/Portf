import { NextResponse, type NextRequest } from "next/server";
import { getGumpliPrice } from "@/lib/gumpli/pricing";
import { GUMPLI_GIFT, isGiftWindowOpen } from "@/lib/gumpli/gift";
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

  // The "claim a free copy" button posts { gift: true }. Stripe enforces the
  // 50-use cap and the expiry on the coupon itself; this only applies it.
  const body = (await request.json().catch(() => ({}))) as { gift?: unknown };
  const gift = body.gift === true && isGiftWindowOpen();

  try {
    const price = getGumpliPrice();
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Stripe allows either a pre-applied discount or the code box, not both.
      ...(gift
        ? { discounts: [{ promotion_code: GUMPLI_GIFT.promotionCodeId }] }
        : { allow_promotion_codes: true }),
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
    if (gift) {
      // Almost always: all 50 claimed, or the offer has ended.
      return NextResponse.json(
        { error: `All ${GUMPLI_GIFT.total} free Christmas copies have been claimed. Gumpli is still ${getGumpliPrice().display}.`, giftGone: true },
        { status: 410 },
      );
    }
    reportError(err, { source: "gumpli-checkout" });
    return NextResponse.json(
      { error: "Could not start checkout right now. Please try again." },
      { status: 500 },
    );
  }
}
