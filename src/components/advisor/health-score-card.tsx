"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFinance } from "@/context/finance-context";
import { cn, formatCurrency } from "@/lib/utils";

export function HealthScoreCard() {
  const { advisorReport, privacyMode } = useFinance();
  const {
    hasData,
    score,
    scoreLabel,
    scoreBreakdown,
    savingsRatePct,
    netBalance,
  } = advisorReport;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = hasData
    ? circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference
    : circumference;

  const strokeColor = !hasData
    ? "var(--muted)"
    : score >= 80
      ? "var(--income)"
      : score >= 60
        ? "var(--info)"
        : score >= 40
          ? "var(--warning)"
          : "var(--expense)";

  const badgeVariant = !hasData
    ? "default"
    : score >= 80
      ? "income"
      : score >= 60
        ? "info"
        : score >= 40
          ? "warning"
          : "expense";

  const factors = [
    {
      label: "Poupança",
      value: scoreBreakdown.savingsScore,
      max: 40,
    },
    {
      label: "50/30/20",
      value: scoreBreakdown.rule503020Score,
      max: 30,
    },
    {
      label: "Limites",
      value: scoreBreakdown.budgetControlScore,
      max: 20,
    },
    {
      label: "Pontualidade",
      value: scoreBreakdown.punctualityScore,
      max: 10,
    },
  ];

  return (
    <Card className="hero-card rounded-[26px]">
      <CardContent className="p-5">
        <div className="flex items-center gap-5">
          {/* SVG Radial Score Gauge */}
          <div className="relative h-[132px] w-[132px] shrink-0">
            <svg
              viewBox="0 0 136 136"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="12"
              />
              {hasData && (
                <circle
                  cx="68"
                  cy="68"
                  r={radius}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className="transition-all duration-700 ease-out"
                />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="tabular-nums text-[34px] font-bold leading-none tracking-tight text-foreground">
                {hasData ? score : "--"}
              </span>
              <span className="mt-1 text-[11px] font-medium text-muted-foreground">
                {hasData ? "de 100" : "score"}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 flex flex-col gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Saúde financeira
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <Badge variant={badgeVariant} className="text-[11.5px] px-2.5 py-1">
                  {scoreLabel}
                </Badge>
              </div>
            </div>

            {hasData ? (
              <div className="text-[12.5px] text-muted-foreground leading-snug">
                Taxa de poupança:{" "}
                <strong className="tabular-nums font-semibold text-foreground">
                  {savingsRatePct.toFixed(1).replace(".", ",")}%
                </strong>
                <br />
                Saldo líquido:{" "}
                <strong
                  className={cn(
                    "tabular-nums font-semibold",
                    netBalance < 0 ? "text-expense" : "text-income"
                  )}
                >
                  {formatCurrency(netBalance, privacyMode)}
                </strong>
              </div>
            ) : (
              <p className="text-[12px] text-muted-foreground leading-snug">
                Adicione receitas e despesas para calcular seu score financeiro.
              </p>
            )}
          </div>
        </div>

        {/* Sub-scores grid */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          {factors.map((f) => (
            <div
              key={f.label}
              className="flex items-center justify-between rounded-xl border border-border/70 bg-card/65 px-3 py-2"
            >
              <span className="text-[11.5px] text-muted-foreground truncate">
                {f.label}
              </span>
              <span className="tabular-nums text-[12px] font-semibold text-foreground shrink-0 ml-1">
                {hasData ? `${f.value}/${f.max}` : `--/${f.max}`}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
