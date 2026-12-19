"use client";

import { MonthHeader } from "@/components/layout/month-header";
import { HealthScoreCard } from "@/components/advisor/health-score-card";
import { Rule503020Card } from "@/components/advisor/rule-503020-card";
import { InsightsFeed } from "@/components/advisor/insights-feed";
import { BudgetLimitsCard } from "@/components/advisor/budget-limits-card";
import { useFinance } from "@/context/finance-context";

export default function ConsultorPage() {
  const { isReady } = useFinance();

  return (
    <>
      <MonthHeader title="Consultor" />

      <main className="flex flex-col gap-4 px-4 pt-3.5 pb-tabbar animate-fade-up">
        {!isReady ? (
          <div className="flex flex-col gap-4">
            <div className="h-[240px] animate-pulse rounded-[26px] bg-card border border-border" />
            <div className="h-[280px] animate-pulse rounded-2xl bg-card border border-border" />
          </div>
        ) : (
          <>
            <HealthScoreCard />
            <Rule503020Card />
            <InsightsFeed />
            <BudgetLimitsCard />
          </>
        )}
      </main>
    </>
  );
}
