import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Plus_Jakarta_Sans,
  Radio_Canada_Big,
  Spline_Sans_Mono,
} from "next/font/google";
import { MarketplaceProvider } from "@/context/MarketplaceContext";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const radioCanadaBig = Radio_Canada_Big({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-radio-canada-big",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-spline-sans-mono",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Nikang",
  title: "Nikang — Free Community Sharing Marketplace · Sri Lanka",
  description:
    "Share what you don't need and find free items offered by neighbours, students, and families across Sri Lanka. 100% free, zero-cost community sharing.",
  appleWebApp: {
    title: "Nikang",
  },
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${radioCanadaBig.variable} ${plusJakartaSans.variable} ${splineSansMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
        <MarketplaceProvider>
          <AppShell>{children}</AppShell>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
