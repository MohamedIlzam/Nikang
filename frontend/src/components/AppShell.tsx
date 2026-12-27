"use client";

import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { OfferItemModal } from "@/components/OfferItemModal";
import { DesktopMessagingWidget } from "@/components/DesktopMessagingWidget";
import { ScrollProgress } from "@/components/ui/scroll-progress";

export interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background font-body">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1 pt-14 md:pt-20">{children}</main>
      <Footer />
      <MobileBottomNav />
      <DesktopMessagingWidget />
      <SignInModal />
      <OfferItemModal />
    </div>
  );
}
