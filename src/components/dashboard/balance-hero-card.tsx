"use client";

import { ArrowDownLeft, ArrowUpRight, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useFinance } from "@/context/finance-context";
import { cn, formatCurrency } from "@/lib/utils";

export function BalanceHeroCard() {
  const { advisorReport, privacyMode } = useFinance();
  const {
    netBalance,
    totalIncome,
    totalExpenses,
    totalBudgetCap,
    budgetUsagePct,
    categoryBudgets,
  } = advisorReport;

  const spentInBudgeted = categoryBudgets
    .filter((b) => b.limit !== null)
    .reduce((acc, b) => acc + b.spent, 0);

  const clampedUsage = budgetUsagePct ?? 0;
  const barToneClass =
    clampedUsage > 100
      ? "bg-expense"
      : clampedUsage >= 80
        ? "bg-warning"
        : "bg-accent";

  const alertCount = categoryBudgets.filter(
    (b) => b.status === "warning" || b.status === "exceeded"
  ).length;

  return (
    <section
      aria-label="Resumo financeiro do mês"
      className="hero-card rounded-[26px] p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground">
            Saldo do mês
          </p>
          <p
            className={cn(
              "mt-1 text-[32px] font-bold leading-none tracking-[-0.03em] tabular-nums",
              netBalance < 0 ? "text-expense" : "text-foreground"
            )}
          >
            {formatCurrency(netBalance, privacyMode)}
          </p>
        </div>

        {alertCount > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warning-soft px-2.5 py-1 text-[11px] font-semibold text-warning">
            <AlertTriangle className="h-3 w-3" />
            {alertCount} alerta{alertCount > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Entradas / Saídas */}
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1.5 rounded-2xl border border-border/70 bg-card/65 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-income-soft text-income">
              <ArrowDownLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            <span className="text-[11.5px] font-medium text-muted-foreground">
              Entradas
            </span>
          </div>
          <p className="text-[15.5px] font-semibold tracking-tight text-income tabular-nums">
            {formatCurrency(totalIncome, privacyMode)}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 rounded-2xl border border-border/70 bg-card/65 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-expense-soft text-expense">
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            <span className="text-[11.5px] font-medium text-muted-foreground">
              Saídas
            </span>
          </div>
          <p className="text-[15.5px] font-semibold tracking-tight text-expense tabular-nums">
            {formatCurrency(totalExpenses, privacyMode)}
          </p>
        </div>
      </div>

      {/* Monthly Budget Progress Bar */}
      <div className="mt-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[12px]">
          <span className="font-medium text-muted-foreground whitespace-nowrap">
            Orçamento mensal
          </span>
          {totalBudgetCap > 0 && budgetUsagePct !== null ? (
            <span
              className={cn(
                "tabular-nums font-semibold whitespace-nowrap",
                clampedUsage > 100
                  ? "text-expense"
                  : clampedUsage >= 80
                    ? "text-warning"
                    : "text-accent"
              )}
            >
              {budgetUsagePct.toFixed(0)}% usado
            </span>
          ) : (
            <span className="text-muted-foreground">Sem limites definidos</span>
          )}
        </div>

        <Progress
          value={clampedUsage}
          max={100}
          className="h-2.5 bg-muted/90"
          indicatorClassName={barToneClass}
        />

        {totalBudgetCap > 0 && (
          <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>{formatCurrency(spentInBudgeted, privacyMode)} gastos</span>
            <span>Teto: {formatCurrency(totalBudgetCap, privacyMode)}</span>
          </div>
        )}
      </div>
    </section>
  );
}
