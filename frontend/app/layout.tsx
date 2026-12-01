import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: { default: "AURELIA | Beauty, captured in form", template: "%s | AURELIA" },
  description: "A contemporary jewellery house presented through an interactive 3D showroom.",
};

export const viewport: Viewport = { themeColor: "#301329" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Tells Next.js to pause smooth scrolling between pages, so a new page always opens at its top.
    <html lang="en" data-scroll-behavior="smooth" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
