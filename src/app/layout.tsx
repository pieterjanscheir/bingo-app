import type { Metadata, Viewport } from "next";
import { Bowlby_One, Caveat, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
const bowlby = Bowlby_One({
  variable: "--font-bowlby",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: { default: "Bingo aan tafel", template: "%s | Bingo aan tafel" },
  description:
    "Maak een bingo over je eigen familie of vrienden. Iedereen krijgt een andere kaart.",
};

export const viewport: Viewport = { themeColor: "#b23a3f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nl"
      className={`${nunito.variable} ${caveat.variable} ${bowlby.variable} antialiased`}
    >
      <body className="min-h-dvh font-sans text-ink">{children}</body>
    </html>
  );
}
