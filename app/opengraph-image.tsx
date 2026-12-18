import { ImageResponse } from "next/og";
import { OgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/components/og/OgCard";
import { SITE } from "@/lib/constants";

export const alt = SITE.TITLE;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="UK · Fixed-Price Delivery"
        title="Fixed-Price MVPs & Landing Pages"
        subtitle="Working products with login from £2,000, payments from £4,000, or landing pages from £350."
      />
    ),
    size,
  );
}
