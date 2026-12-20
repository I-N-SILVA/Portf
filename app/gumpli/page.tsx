import type { Metadata } from "next";
import { getGumpliPrice } from "@/lib/gumpli/pricing";
import { getGumpliGiftStatus } from "@/lib/gumpli/gift";
import GumpliLanding from "@/components/gumpli/GumpliLanding";
import { CLIENT_SITE } from "@/lib/client-content";

const SOCIAL_TITLE = "Gumpli | Clipboard history for Mac";
const SOCIAL_DESCRIPTION =
  "Find what you copied earlier. Keep the replies, links and snippets you reuse in Packs.";

/** Every 5 minutes: price phases end on time and the free-copy count stays fresh. */
export const revalidate = 300;

export function generateMetadata(): Metadata {
  const price = getGumpliPrice();
  return {
  title: { absolute: "Gumpli | Good stuff sticks." },
  description: `A little staying power for your Mac. Recover what you copied, keep useful things in Packs, and make your clipboard feel like yours. ${price.phaseName} ${price.display}.`,
  alternates: { canonical: "https://iamnsilva.me/gumpli" },
  openGraph: {
    title: SOCIAL_TITLE,
    description: SOCIAL_DESCRIPTION,
    url: "https://iamnsilva.me/gumpli",
    siteName: "Gumpli",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: SOCIAL_TITLE, description: SOCIAL_DESCRIPTION },
  icons: { icon: "/gumpli/icon.png", apple: "/gumpli/icon.png" },
  };
}

export default async function GumpliPage() {
  const gift = await getGumpliGiftStatus();
  return <GumpliLanding contactEmail={CLIENT_SITE.EMAIL} price={getGumpliPrice()} gift={gift} />;
}
