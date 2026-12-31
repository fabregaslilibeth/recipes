import type { Metadata } from "next";
import { Gabarito, Instrument_Sans } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });

export const metadata: Metadata = {
  title: {
    default: "seconds pls: recipes worth making twice",
    template: "%s | seconds pls",
  },
  description:
    "Kitchen-tested recipes with clear steps and honest timings, from slow breakfasts to weeknight dinners, bakes and cold drinks.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gabarito.variable} ${instrument.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        {/* Each page renders its own header so the landing page can lay it over the banner. */}
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
