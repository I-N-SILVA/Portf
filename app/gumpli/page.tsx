import type { Metadata } from "next";
import { getGumpliPrice } from "@/lib/gumpli/pricing";
import GumpliLanding from "@/components/gumpli/GumpliLanding";
import { CLIENT_SITE } from "@/lib/client-content";

/** Hourly, so the launch price ends on time without a deploy. */
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const price = getGumpliPrice();
  return {
  title: { absolute: "Gumpli | Good stuff sticks." },
  description: `A little staying power for your Mac. Recover what you copied, keep useful things in Packs, and make your clipboard feel like yours. ${price.isLaunch ? "Launch lifetime offer" : "Lifetime licence"} ${price.display}.`,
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

export default function GumpliPage() {
  return <GumpliLanding contactEmail={CLIENT_SITE.EMAIL} price={getGumpliPrice()} />;
}
