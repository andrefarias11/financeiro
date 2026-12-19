"use client";

import {
  AlertTriangle,
  Clock,
  Percent,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useFinance } from "@/context/finance-context";
import { cn } from "@/lib/utils";
import type { AdvisorInsight } from "@/types/finance";

function maskCurrencyInText(text: string, privacyMode: boolean): string {
  if (!privacyMode) return text;
  return text.replace(/-?\s?R\$\s?[\d.,]+/g, "R$ •••••");
}

function InsightIcon({ icon }: { icon: AdvisorInsight["icon"] }) {
  switch (icon) {
    case "percent":
      return <Percent className="h-4 w-4" />;
    case "trend-up":
      return <TrendingUp className="h-4 w-4" />;
    case "trend-down":
      return <TrendingDown className="h-4 w-4" />;
    case "forecast":
      return <Wallet className="h-4 w-4" />;
    case "alert":
      return <AlertTriangle className="h-4 w-4" />;
    case "clock":
      return <Clock className="h-4 w-4" />;
    default:
      return <Sparkles className="h-4 w-4" />;
  }
}

export function InsightsFeed() {
  const { advisorReport, privacyMode } = useFinance();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Insights acionáveis</CardTitle>
        <CardDescription>
          Diagnóstico automático baseado nos seus lançamentos reais
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-2.5">
        {advisorReport.insights.map((insight) => {
          const iconBg =
            insight.tone === "positive"
              ? "bg-income-soft text-income"
              : insight.tone === "warning"
                ? "bg-warning-soft text-warning"
                : insight.tone === "critical"
                  ? "bg-expense-soft text-expense"
                  : "bg-info-soft text-info";

          return (
            <div
              key={insight.id}
              className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card-elevated/60 p-3.5"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  iconBg
                )}
              >
                <InsightIcon icon={insight.icon} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13.5px] font-semibold leading-snug text-foreground">
                    {insight.title}
                  </p>
                  {insight.metric && (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                        iconBg
                      )}
                    >
                      {maskCurrencyInText(insight.metric, privacyMode)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {maskCurrencyInText(insight.description, privacyMode)}
                </p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
