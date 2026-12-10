import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://apex-motors-website.onrender.com"),
  title: {
    default: "Apex Motors — Luxury & Performance Dealership",
    template: "%s | Apex Motors",
  },
  description:
    "Apex Motors is an authorised luxury and performance dealership offering Aston Martin, Ferrari, BMW, Mercedes-Benz, Lamborghini, Porsche, Audi, Range Rover and Bentley. Book a test drive, secure your build and manage the entire purchase online.",
  keywords: [
    "luxury car dealership",
    "supercars for sale",
    "Aston Martin dealer",
    "Ferrari dealer",
    "BMW M cars",
    "Mercedes AMG dealer",
    "Lamborghini dealer",
    "Porsche dealer",
    "test drive booking",
    "car finance",
  ],
  authors: [{ name: "Apex Motors" }],
  openGraph: {
    title: "Apex Motors — Luxury & Performance Dealership",
    description:
      "Curate, certify and drive away in the world's most desirable cars. Book a private test drive at Apex Motors.",
    type: "website",
    images: ["/images/hero-showroom.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#07080b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="bg-void text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
