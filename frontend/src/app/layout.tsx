import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MarketplaceProvider } from "@/context/MarketplaceContext";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Radio+Canada+Big:wght@600;700&family=Spline+Sans+Mono:wght@500&display=swap"
          rel="stylesheet"
        />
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
