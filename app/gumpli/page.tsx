import type { Metadata } from "next";
import { getGumpliPrice } from "@/lib/gumpli/pricing";
import { getGumpliGiftStatus } from "@/lib/gumpli/gift";
import GumpliLanding from "@/components/gumpli/GumpliLanding";
import { CLIENT_SITE } from "@/lib/client-content";

/** Every 5 minutes: price phases end on time and the free-copy count stays fresh. */
export const revalidate = 300;

export function generateMetadata(): Metadata {
  const price = getGumpliPrice();
  return {
  title: { absolute: "Gumpli | Good stuff sticks." },
  description: `A little staying power for your Mac. Recover what you copied, keep useful things in Packs, and make your clipboard feel like yours. ${price.phaseName} ${price.display}.`,
  alternates: { canonical: "https://iamnsilva.me/gumpli" },
  openGraph: {
    title: "Gumpli | Good stuff sticks.",
    description: "A friendly clipboard with staying power. Made for Mac, by Ian Silva.",
    url: "https://iamnsilva.me/gumpli",
    siteName: "Gumpli",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Gumpli | Good stuff sticks.", description: "A friendly clipboard with staying power. Made for Mac, by Ian Silva." },
  icons: { icon: "/gumpli/icon.png", apple: "/gumpli/icon.png" },
  };
}

export default async function GumpliPage() {
  const gift = await getGumpliGiftStatus();
  return <GumpliLanding contactEmail={CLIENT_SITE.EMAIL} price={getGumpliPrice()} gift={gift} />;
}
