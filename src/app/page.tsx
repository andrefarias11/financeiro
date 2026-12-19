"use client";

import Link from "next/link";
import { Sparkles, ChevronRight } from "lucide-react";
import { MonthHeader } from "@/components/layout/month-header";
import { BalanceHeroCard } from "@/components/dashboard/balance-hero-card";
import { CategoryDonutCard } from "@/components/dashboard/category-donut-card";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { useFinance } from "@/context/finance-context";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { isReady, advisorReport } = useFinance();

  const scoreTone = !advisorReport.hasData
    ? "text-muted-foreground bg-muted"
    : advisorReport.score >= 80
      ? "text-income bg-income-soft"
      : advisorReport.score >= 60
        ? "text-info bg-info-soft"
        : advisorReport.score >= 40
          ? "text-warning bg-warning-soft"
          : "text-expense bg-expense-soft";

  return (
    <>
      <MonthHeader title="Pulso" />

      <main className="flex flex-col gap-4 px-4 pt-3.5 pb-tabbar animate-fade-up">
        {!isReady ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <div className="h-[208px] animate-pulse rounded-[26px] bg-card border border-border" />
            <div className="h-[68px] animate-pulse rounded-2xl bg-card border border-border" />
            <div className="h-[340px] animate-pulse rounded-2xl bg-card border border-border" />
          </div>
        ) : (
          <>
            <BalanceHeroCard />

            {/* Compact Advisor Shortcut Banner */}
            <Link
              href="/consultor"
              className="surface-card flex min-h-[62px] items-center justify-between gap-3 rounded-2xl px-4 py-3 transition-transform active:scale-[0.985]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Sparkles className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-foreground truncate">
                    {advisorReport.hasData
                      ? `Saúde financeira: ${advisorReport.scoreLabel}`
                      : "Consultor financeiro"}
                  </p>
                  <p className="text-[11.5px] text-muted-foreground truncate">
                    {advisorReport.hasData
                      ? "50/30/20, projeção e limites"
                      : "Adicione lançamentos para ver o score"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={cn(
                    "tabular-nums rounded-full px-2.5 py-1 text-[12px] font-bold",
                    scoreTone
                  )}
                >
                  {advisorReport.hasData ? advisorReport.score : "--"}
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>

            <CategoryDonutCard />
            <RecentTransactions />
          </>
        )}
      </main>
    </>
  );
}
