import type { Metadata } from "next";
import GumpliLanding from "@/components/gumpli/GumpliLanding";
import { CLIENT_SITE } from "@/lib/client-content";

// Keep this React document out of static HTML post-processing. The host inserts
// a head comment/whitespace into static responses that breaks React hydration.
// Netlify function responses retain the exact server-rendered markup.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Gumpli | Good stuff sticks." },
  description: "A little staying power for your Mac. Recover what you copied, keep useful things in Packs, and make your clipboard feel like yours. Join the private alpha.",
  alternates: { canonical: "https://iamnsilva.me/gumpli" },
  // Keep the private-alpha preview out of search until release and domain readiness are verified.
  robots: { index: false, follow: true },
  openGraph: {
    title: "Gumpli | Good stuff sticks.",
    description: "A friendly clipboard with staying power. Made for Mac, by Ian Silva.",
    url: "https://iamnsilva.me/gumpli",
    siteName: "Gumpli",
    images: [{ url: "/gumpli/icon.png", width: 1024, height: 1024, alt: "Gumpli’s smiling pink gum mascot" }],
    type: "website",
  },
  twitter: { card: "summary", title: "Gumpli | Good stuff sticks.", description: "A friendly clipboard with staying power. Private Mac alpha.", images: ["/gumpli/icon.png"] },
  icons: { icon: "/gumpli/icon.png", apple: "/gumpli/icon.png" },
};

export default function GumpliPage() {
  return <GumpliLanding contactEmail={CLIENT_SITE.EMAIL} />;
}
