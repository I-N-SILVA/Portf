import { ImageResponse } from "next/og";
import { OgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/components/og/OgCard";

export const alt = "Gumpli | Good stuff sticks.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="Mac App · Private Alpha"
        title="Gumpli — A clipboard worth keeping."
        subtitle="Find text, links and images you copied earlier. Save favourites in Packs so they stay beyond your history."
      />
    ),
    size,
  );
}
