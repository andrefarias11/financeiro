"use client";

import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useFinance } from "@/context/finance-context";
import { useIsClient } from "@/hooks/use-is-client";
import { cn, formatCurrency } from "@/lib/utils";
import { CategoryIconBadge } from "@/components/shared/category-icon-badge";

interface DonutDatum {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  value: number;
  pct: number;
}

export function CategoryDonutCard() {
  const { monthTransactions, categoryMap, privacyMode } = useFinance();
  const isClient = useIsClient();
  const [activeId, setActiveId] = useState<string | null>(null);

  const { data, total } = useMemo(() => {
    const totals = new Map<string, number>();
    let sum = 0;

    for (const tx of monthTransactions) {
      if (tx.type !== "expense") continue;
      totals.set(tx.categoryId, (totals.get(tx.categoryId) ?? 0) + tx.amount);
      sum += tx.amount;
    }

    const items: DonutDatum[] = Array.from(totals.entries())
      .map(([categoryId, value]) => {
        const cat = categoryMap.get(categoryId);
        return {
          categoryId,
          name: cat?.name ?? "Sem categoria",
          icon: cat?.icon ?? "Tag",
          color: cat?.color ?? "#64748B",
          value,
          pct: sum > 0 ? (value / sum) * 100 : 0,
        };
      })
      .sort((a, b) => b.value - a.value);

    return { data: items, total: sum };
  }, [monthTransactions, categoryMap]);

  const activeDatum = useMemo(
    () => data.find((d) => d.categoryId === activeId) ?? null,
    [data, activeId]
  );

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>Gastos por categoria</CardTitle>
          <CardDescription>
            Toque em uma fatia ou item para destacar
          </CardDescription>
        </div>
        {activeDatum && (
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="min-h-[32px] rounded-full bg-muted px-2.5 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Ver total
          </button>
        )}
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              Nenhuma despesa neste mês
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Toque em + para registrar seu primeiro gasto.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Donut Chart with Dynamic Center Label */}
            <div className="relative h-[204px] w-full">
              {isClient ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={2.5}
                      cornerRadius={6}
                      stroke="none"
                      isAnimationActive={false}
                      onClick={(_entry, index) => {
                        const clicked = data[index];
                        if (!clicked) return;
                        setActiveId((prev) =>
                          prev === clicked.categoryId ? null : clicked.categoryId
                        );
                      }}
                    >
                      {data.map((entry) => {
                        const isDimmed =
                          activeId !== null && activeId !== entry.categoryId;
                        return (
                          <Cell
                            key={entry.categoryId}
                            fill={entry.color}
                            fillOpacity={isDimmed ? 0.28 : 1}
                            style={{ cursor: "pointer", outline: "none" }}
                          />
                        );
                      })}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="mx-auto mt-2 h-[176px] w-[176px] rounded-full border-[22px] border-muted/70" />
              )}

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="max-w-[116px] truncate text-[11px] font-medium text-muted-foreground">
                  {activeDatum ? activeDatum.name : "Total de saídas"}
                </span>
                <span className="mt-0.5 tabular-nums text-[16px] font-bold tracking-tight text-foreground">
                  {formatCurrency(
                    activeDatum ? activeDatum.value : total,
                    privacyMode
                  )}
                </span>
                {activeDatum && (
                  <span className="mt-0.5 tabular-nums text-[11px] font-semibold text-accent">
                    {activeDatum.pct.toFixed(1).replace(".", ",")}%
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Touch Legend */}
            <div className="flex flex-col gap-1">
              {data.slice(0, 6).map((item) => {
                const selected = activeId === item.categoryId;
                return (
                  <button
                    key={item.categoryId}
                    type="button"
                    onClick={() =>
                      setActiveId((prev) =>
                        prev === item.categoryId ? null : item.categoryId
                      )
                    }
                    className={cn(
                      "flex min-h-[46px] w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors cursor-pointer",
                      selected
                        ? "bg-muted ring-1 ring-border"
                        : "hover:bg-muted/50 active:bg-muted/70"
                    )}
                  >
                    <CategoryIconBadge
                      iconName={item.icon}
                      color={item.color}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-foreground">
                      {item.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-[11.5px] font-medium text-muted-foreground">
                      {item.pct.toFixed(0)}%
                    </span>
                    <span className="shrink-0 tabular-nums text-[13.5px] font-semibold text-foreground min-w-[78px] text-right">
                      {formatCurrency(item.value, privacyMode)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
