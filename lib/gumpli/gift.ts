import "server-only";
import { unstable_cache } from "next/cache";
import { getStripe } from "@/lib/stripe/server";

/**
 * Christmas gift: the first 50 copies are free with code XMAS50.
 * The cap and the expiry are enforced by Stripe (coupon 0PxNyWcC: 50
 * redemptions, expires 25 Dec 23:59 UTC). This file only reads the count
 * for the landing page and applies the code for the "claim" button.
 */
export const GUMPLI_GIFT = {
  code: "XMAS50",
  couponId: "0PxNyWcC",
  promotionCodeId: "promo_1UoQGoAULRfuawtuNT18vKPF",
  total: 50,
  /** Exclusive end: midnight after Christmas Day, UK time (GMT). */
  endsAt: new Date("2026-12-26T00:00:00Z"),
  endsLabel: "Christmas Day",
} as const;

export interface GumpliGiftStatus {
  code: string;
  total: number;
  /** Null when the count can't be read; the offer still shows. */
  remaining: number | null;
  endsLabel: string;
}

export function isGiftWindowOpen(now: Date = new Date()): boolean {
  return now.getTime() < GUMPLI_GIFT.endsAt.getTime();
}

const readCoupon = unstable_cache(
  async () => {
    const coupon = await getStripe().coupons.retrieve(GUMPLI_GIFT.couponId);
    return { redeemed: coupon.times_redeemed, valid: coupon.valid };
  },
  ["gumpli-gift-coupon"],
  { revalidate: 60 },
);

/** The gift as the landing page should show it, or null once it's over. */
export async function getGumpliGiftStatus(now: Date = new Date()): Promise<GumpliGiftStatus | null> {
  if (!isGiftWindowOpen(now)) return null;
  const base = { code: GUMPLI_GIFT.code, total: GUMPLI_GIFT.total, endsLabel: GUMPLI_GIFT.endsLabel };
  try {
    const { redeemed, valid } = await readCoupon();
    const remaining = Math.max(0, GUMPLI_GIFT.total - redeemed);
    if (!valid || remaining === 0) return null;
    return { ...base, remaining };
  } catch {
    return { ...base, remaining: null };
  }
}
