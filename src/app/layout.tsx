import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Cinzel, Orbitron, Share_Tech_Mono } from "next/font/google";
import "./globals.css";
import { BitcoinBar } from "@/components/BitcoinBar";
import { Footer } from "@/components/Footer";
import { FxBackground } from "@/components/FxBackground";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Header } from "@/components/Header";
import { SponsorBar } from "@/components/SponsorBar";
import { Ticker } from "@/components/Ticker";
import { HOUSE_SPONSOR_SLUG, siteUrl } from "@/lib/site";
import { getBarSponsor } from "@/lib/sponsors";

const sans = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});

const display = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-orbitron",
});

const regal = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-cinzel",
});

const mono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-share-tech",
});

export const viewport: Viewport = {
  themeColor: "#040810",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Find a business barter exchange",
    template: "%s | Trade Exchange Finder",
  },
  description:
    "A directory of business barter and trade exchanges for small business owners. Compare location, networks, and published fees. Missing figures are marked Not published.",
  applicationName: "Trade Exchange Finder",
  openGraph: {
    type: "website",
    siteName: "Trade Exchange Finder",
    locale: "en_US",
    title: "Trade Exchange Finder",
    description: "Compare business barter exchanges. Unpublished figures stay blank.",
  },
  twitter: { card: "summary_large_image" },
  verification: {
    google: "IqDa0Q_2UJAB7Mpaxlo-n6XybBofGDbfwrqLUyv5DmA",
  },
};

export const revalidate = 300;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sponsor = await getBarSponsor();
  const bar = {
    slug: sponsor?.slug || HOUSE_SPONSOR_SLUG,
    name: sponsor?.name || "Your exchange here",
    tagline: sponsor?.tagline || "Reach owners who are comparing trade exchanges.",
  };

  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${regal.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:border focus:border-cyan focus:bg-card focus:px-3 focus:py-2">
          Skip to content
        </a>
        <FxBackground />
        <BitcoinBar />
        <SponsorBar sponsor={bar} />
        <Header />
        <Ticker />
        <main id="content" className="flex-1">
          {children}
        </main>
        <Footer />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
