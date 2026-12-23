import type { Metadata } from "next";
import { getGumpliPrice } from "@/lib/gumpli/pricing";
import { getGumpliGiftStatus } from "@/lib/gumpli/gift";
import GumpliLanding from "@/components/gumpli/GumpliLanding";
import { CLIENT_SITE } from "@/lib/client-content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://iamnsilva.me";
const PAGE_URL = new URL("/gumpli", SITE_URL).href;
const SOCIAL_TITLE = "Gumpli | Clipboard history for Mac";
const SOCIAL_DESCRIPTION =
  "Find what you copied earlier. Keep the replies, links and snippets you reuse in Packs.";
const SOCIAL_IMAGE = {
  url: `${PAGE_URL}/social-card-v2.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Good stuff sticks. Clipboard history for Mac, beside the pink Gumpli mascot.",
};

/** Every 5 minutes: price phases end on time and the free-copy count stays fresh. */
export const revalidate = 300;

export function generateMetadata(): Metadata {
  const price = getGumpliPrice();
  return {
    title: { absolute: "Gumpli | Good stuff sticks." },
    description: `A little staying power for your Mac. Recover what you copied, keep useful things in Packs, and make your clipboard feel like yours. ${price.phaseName} ${price.display}.`,
    alternates: { canonical: PAGE_URL },
    openGraph: {
      title: SOCIAL_TITLE,
      description: SOCIAL_DESCRIPTION,
      url: PAGE_URL,
      siteName: "Gumpli",
      type: "website",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: SOCIAL_TITLE,
      description: SOCIAL_DESCRIPTION,
      images: [SOCIAL_IMAGE],
    },
    icons: { icon: "/gumpli/icon.png", apple: "/gumpli/icon.png" },
  };
}

export default async function GumpliPage() {
  const gift = await getGumpliGiftStatus();
  return <GumpliLanding contactEmail={CLIENT_SITE.EMAIL} price={getGumpliPrice()} gift={gift} />;
}
