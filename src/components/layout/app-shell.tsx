"use client";

import type { ReactNode } from "react";
import { BottomTabBar } from "@/components/layout/bottom-tab-bar";
import { SettingsDrawer } from "@/components/layout/settings-drawer";
import { TransactionDrawer } from "@/components/transactions/transaction-drawer";
import { ToastBanner } from "@/components/ui/toast-banner";
import { useFinance } from "@/context/finance-context";

export function AppShell({ children }: { children: ReactNode }) {
  const { toast } = useFinance();

  return (
    <div className="min-h-dvh w-full bg-background">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-background sm:border-x sm:border-border/60 sm:shadow-[0_0_80px_-30px_rgba(0,0,0,0.85)]">
        <ToastBanner toast={toast} />
        <div className="flex-1 flex flex-col">{children}</div>
        <BottomTabBar />
        <TransactionDrawer />
        <SettingsDrawer />
      </div>
    </div>
  );
}
