"use client";

import { useState } from "react";
import { AlertTriangle, Check, ChevronRight, Trash2, X } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CategoryIconBadge } from "@/components/shared/category-icon-badge";
import { useFinance } from "@/context/finance-context";
import {
  cn,
  formatCurrency,
  formatCurrencyInputValue,
  generateId,
  parseCurrencyInput,
} from "@/lib/utils";
import type { CategoryBudgetStatus } from "@/types/finance";

function LimitDrawerForm({
  target,
  onClose,
}: {
  target: CategoryBudgetStatus;
  onClose: () => void;
}) {
  const { saveBudgetGoal, deleteBudgetGoal, privacyMode } = useFinance();
  const [limitRaw, setLimitRaw] = useState(
    target.limit ? formatCurrencyInputValue(target.limit) : ""
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseCurrencyInput(limitRaw);
    if (val <= 0) {
      setError("Informe um teto mensal maior que zero.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await saveBudgetGoal({
        id: generateId("goal"),
        categoryId: target.category.id,
        monthlyLimit: val,
        updatedAt: new Date().toISOString(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setSaving(true);
    try {
      await deleteBudgetGoal(target.category.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card-elevated p-3.5">
        <CategoryIconBadge
          iconName={target.category.icon}
          color={target.category.color}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-semibold text-foreground">
            {target.category.name}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            Gasto neste mês: {formatCurrency(target.spent, privacyMode)}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 rounded-2xl border border-border bg-card-elevated px-4 py-3">
        <label
          htmlFor="budget-limit-input"
          className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Teto mensal
        </label>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold text-accent">R$</span>
          <input
            id="budget-limit-input"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={limitRaw}
            onChange={(e) => setLimitRaw(e.target.value)}
            className="w-full bg-transparent text-3xl font-bold tracking-tight text-foreground placeholder:text-muted-foreground/45 tabular-nums focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-expense-soft px-3 py-2 text-xs font-medium text-expense">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={saving} className="w-full">
        <Check className="h-4 w-4" />
        Salvar limite mensal
      </Button>

      {target.limit !== null && (
        <Button
          type="button"
          variant="destructiveSoft"
          disabled={saving}
          onClick={() => void handleRemove()}
          className="w-full"
        >
          <Trash2 className="h-4 w-4" />
          Remover limite
        </Button>
      )}
    </form>
  );
}

export function BudgetLimitsCard() {
  const { advisorReport, privacyMode } = useFinance();
  const [editingTarget, setEditingTarget] =
    useState<CategoryBudgetStatus | null>(null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Limites por categoria</CardTitle>
          <CardDescription>
            Alertas automáticos ao atingir 80% ou ultrapassar 100% do teto. Toque para ajustar.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2.5">
          {advisorReport.categoryBudgets.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              Nenhuma categoria de despesa cadastrada.
            </p>
          ) : (
            advisorReport.categoryBudgets.map((item) => {
              const barClass =
                item.status === "exceeded"
                  ? "bg-expense"
                  : item.status === "warning"
                    ? "bg-warning"
                    : "bg-accent";

              return (
                <button
                  key={item.category.id}
                  type="button"
                  onClick={() => setEditingTarget(item)}
                  className={cn(
                    "flex flex-col gap-2 rounded-2xl border p-3.5 text-left transition-colors active:bg-muted/70 cursor-pointer",
                    item.status === "exceeded"
                      ? "border-expense/35 bg-expense-soft/40"
                      : item.status === "warning"
                        ? "border-warning/35 bg-warning-soft/35"
                        : "border-border/70 bg-card-elevated/60 hover:bg-muted/40"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <CategoryIconBadge
                      iconName={item.category.icon}
                      color={item.category.color}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13.5px] font-semibold text-foreground">
                          {item.category.name}
                        </span>
                        {item.status === "exceeded" && (
                          <Badge variant="expense" className="px-1.5 py-0 text-[10px]">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            +100%
                          </Badge>
                        )}
                        {item.status === "warning" && (
                          <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            ≥80%
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11.5px] text-muted-foreground tabular-nums">
                        {item.limit !== null
                          ? `${formatCurrency(item.spent, privacyMode)} de ${formatCurrency(item.limit, privacyMode)}`
                          : `${formatCurrency(item.spent, privacyMode)} · Sem teto definido`}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {item.pct !== null ? (
                        <span
                          className={cn(
                            "tabular-nums text-[13px] font-bold",
                            item.status === "exceeded"
                              ? "text-expense"
                              : item.status === "warning"
                                ? "text-warning"
                                : "text-income"
                          )}
                        >
                          {item.pct.toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-accent">
                          Definir
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  {item.limit !== null && item.pct !== null && (
                    <Progress
                      value={item.pct}
                      max={100}
                      className="h-2"
                      indicatorClassName={barClass}
                    />
                  )}
                </button>
              );
            })
          )}
        </CardContent>
      </Card>

      <Drawer
        open={editingTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditingTarget(null);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <div>
              <DrawerTitle>Ajustar limite mensal</DrawerTitle>
              <DrawerDescription>
                Você será alertado ao atingir 80% ou passar de 100%
              </DrawerDescription>
            </div>
            <DrawerClose asChild>
              <button
                type="button"
                aria-label="Fechar"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </DrawerClose>
          </DrawerHeader>

          <DrawerBody>
            {editingTarget && (
              <LimitDrawerForm
                key={editingTarget.category.id}
                target={editingTarget}
                onClose={() => setEditingTarget(null)}
              />
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
