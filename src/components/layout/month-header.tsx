"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Moon,
  Sun,
  SlidersHorizontal,
} from "lucide-react";
import { useFinance } from "@/context/finance-context";
import { useTheme } from "@/context/theme-context";
import { formatMonthLabel } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-is-client";

interface MonthHeaderProps {
  title: string;
  showMonthSwitcher?: boolean;
}

export function MonthHeader({
  title,
  showMonthSwitcher = true,
}: MonthHeaderProps) {
  const {
    selectedMonth,
    shiftMonth,
    privacyMode,
    togglePrivacyMode,
    setSettingsOpen,
  } = useFinance();
  const { theme, toggleTheme } = useTheme();
  const isClient = useIsClient();

  const monthLabel = formatMonthLabel(selectedMonth);

  return (
    <header className="glass-bar sticky top-0 z-30 border-b border-border/70 safe-top">
      <div className="flex flex-col gap-2 px-4 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent font-bold text-xs tracking-tighter border border-accent/20"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="3 14 7 14 10 7 14 17 17 10 21 10" />
              </svg>
            </span>
            <h1 className="truncate text-[18px] font-semibold tracking-tight text-foreground">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={togglePrivacyMode}
              aria-label={privacyMode ? "Mostrar valores" : "Ocultar valores"}
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground active:scale-95 cursor-pointer"
            >
              {isClient && privacyMode ? (
                <EyeOff className="h-[19px] w-[19px]" />
              ) : (
                <Eye className="h-[19px] w-[19px]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
              }
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground active:scale-95 cursor-pointer"
            >
              {isClient && theme === "light" ? (
                <Moon className="h-[19px] w-[19px]" />
              ) : (
                <Sun className="h-[19px] w-[19px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Backup e ajustes"
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground active:scale-95 cursor-pointer"
            >
              <SlidersHorizontal className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        {showMonthSwitcher && (
          <div className="flex items-center justify-between rounded-2xl border border-border bg-card-elevated/80 px-1 py-0.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Mês anterior"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <span className="text-[14px] font-semibold tracking-tight text-foreground tabular-nums">
              {monthLabel}
            </span>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Próximo mês"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
