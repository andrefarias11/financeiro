"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useFinance } from "@/context/finance-context";
import { cn, formatCurrency } from "@/lib/utils";

export function Rule503020Card() {
  const { advisorReport, privacyMode } = useFinance();
  const { rule503020, totalIncome } = advisorReport;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Regra 50 / 30 / 20</CardTitle>
        <CardDescription>
          Comparativo automático entre o ideal e o seu mês real (traço marca a meta)
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {totalIncome <= 0 ? (
          <p className="rounded-xl bg-muted/60 px-3 py-4 text-center text-xs text-muted-foreground">
            Adicione uma receita neste mês para calcular sua divisão 50/30/20 automaticamente.
          </p>
        ) : (
          rule503020.map((item) => {
            const barClass =
              item.status === "good"
                ? "bg-accent"
                : item.status === "warning"
                  ? "bg-warning"
                  : "bg-expense";

            const statusTextClass =
              item.status === "good"
                ? "text-income"
                : item.status === "warning"
                  ? "text-warning"
                  : "text-expense";

            return (
              <div
                key={item.bucket}
                className="flex flex-col gap-1.5 rounded-2xl border border-border/70 bg-card-elevated/60 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-foreground">
                      {item.label}
                    </p>
                    <p className="text-[11.5px] text-muted-foreground">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={cn(
                        "tabular-nums text-[14.5px] font-bold",
                        statusTextClass
                      )}
                    >
                      {item.actualPct.toFixed(1).replace(".", ",")}%
                    </span>
                    <span className="ml-1 text-[11px] text-muted-foreground tabular-nums">
                      / {item.idealPct}%
                    </span>
                  </div>
                </div>

                <Progress
                  value={item.actualPct}
                  max={Math.max(100, item.actualPct)}
                  markerPct={
                    (item.idealPct / Math.max(100, item.actualPct)) * 100
                  }
                  className="mt-1 h-2.5"
                  indicatorClassName={barClass}
                />

                <div className="mt-0.5 flex items-center justify-between text-[11.5px] text-muted-foreground tabular-nums">
                  <span>
                    Real:{" "}
                    <strong className="font-semibold text-foreground">
                      {formatCurrency(item.actualAmount, privacyMode)}
                    </strong>
                  </span>
                  <span>
                    Meta: {formatCurrency(item.idealAmount, privacyMode)}
                  </span>
                </div>

                {item.bucket === "savings" &&
                  typeof item.investedAmount === "number" &&
                  typeof item.freeSurplus === "number" && (
                    <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                      Aportes: {formatCurrency(item.investedAmount, privacyMode)} · Saldo livre:{" "}
                      {formatCurrency(item.freeSurplus, privacyMode)}
                    </p>
                  )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
