import type { Metadata } from "next";
import GumpliLanding from "@/components/gumpli/GumpliLanding";
import { CLIENT_SITE } from "@/lib/client-content";

export const metadata: Metadata = {
  title: { absolute: "Gumpli | Good stuff sticks." },
  description: "A little staying power for your Mac. Recover what you copied, keep useful things in Packs, and make your clipboard feel like yours. Launch lifetime offer £8.88.",
  alternates: { canonical: "https://iamnsilva.me/gumpli" },
  openGraph: {
    title: "Gumpli | Good stuff sticks.",
    description: "A friendly clipboard with staying power. Made for Mac, by Ian Silva.",
    url: "https://iamnsilva.me/gumpli",
    siteName: "Gumpli",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Gumpli | Good stuff sticks.", description: "A friendly clipboard with staying power. Private Mac alpha." },
  icons: { icon: "/gumpli/icon.png", apple: "/gumpli/icon.png" },
};

export default function GumpliPage() {
  return <GumpliLanding contactEmail={CLIENT_SITE.EMAIL} />;
}
