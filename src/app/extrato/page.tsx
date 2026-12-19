"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { MonthHeader } from "@/components/layout/month-header";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TransactionRow } from "@/components/shared/transaction-row";
import {
  ExtratoFilterDrawer,
  type MethodFilter,
  type StatusFilter,
  type TypeFilter,
} from "@/components/transactions/extrato-filter-drawer";
import { useFinance } from "@/context/finance-context";
import { cn, formatCurrency, formatGroupDateHeader } from "@/lib/utils";
import type { Transaction } from "@/types/finance";

const TODAY_REF_DATE = "2026-12-19";

export default function ExtratoPage() {
  const {
    isReady,
    monthTransactions,
    categories,
    categoryMap,
    privacyMode,
    openTransactionDrawer,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [methodFilter, setMethodFilter] = useState<MethodFilter>("all");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const activeAdvancedFilterCount =
    (typeFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (methodFilter !== "all" ? 1 : 0);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return monthTransactions.filter((tx) => {
      if (selectedCategoryId !== "all" && tx.categoryId !== selectedCategoryId) {
        return false;
      }
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (statusFilter !== "all" && tx.status !== statusFilter) return false;
      if (methodFilter !== "all" && tx.paymentMethod !== methodFilter) {
        return false;
      }
      if (q) {
        const catName = categoryMap.get(tx.categoryId)?.name ?? "";
        const haystack = `${tx.description} ${catName} ${tx.notes ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    monthTransactions,
    selectedCategoryId,
    typeFilter,
    statusFilter,
    methodFilter,
    searchQuery,
    categoryMap,
  ]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === "income") income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filtered]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const list = map.get(tx.date) ?? [];
      list.push(tx);
      map.set(tx.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const resetAllFilters = () => {
    setSelectedCategoryId("all");
    setTypeFilter("all");
    setStatusFilter("all");
    setMethodFilter("all");
    setSearchQuery("");
  };

  return (
    <>
      <MonthHeader title="Extrato" />

      <main className="flex flex-col gap-3.5 px-4 pt-3.5 pb-tabbar animate-fade-up">
        {/* Dynamic Filtered Totalizer */}
        <section
          aria-label="Resumo dos itens filtrados"
          className="surface-card rounded-2xl p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Total filtrado ({filtered.length}{" "}
                {filtered.length === 1 ? "item" : "itens"})
              </p>
              <p
                className={cn(
                  "mt-0.5 tabular-nums text-[24px] font-bold tracking-tight",
                  totals.net < 0 ? "text-expense" : "text-foreground"
                )}
              >
                {formatCurrency(totals.net, privacyMode)}
              </p>
            </div>
            {(activeAdvancedFilterCount > 0 ||
              selectedCategoryId !== "all" ||
              searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[34px] rounded-full bg-muted px-3 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-income-soft px-2.5 py-1 text-[11.5px] font-semibold text-income tabular-nums">
              <ArrowDownLeft className="h-3 w-3" />
              {formatCurrency(totals.income, privacyMode)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-expense-soft px-2.5 py-1 text-[11.5px] font-semibold text-expense tabular-nums">
              <ArrowUpRight className="h-3 w-3" />
              {formatCurrency(totals.expense, privacyMode)}
            </span>
          </div>
        </section>

        {/* Search + Advanced Filter Sheet Trigger */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="extrato-search"
              type="search"
              placeholder="Buscar descrição ou categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex min-h-[44px] w-full rounded-2xl border border-border bg-card pl-10 pr-9 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpar busca"
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterDrawerOpen(true)}
            aria-label="Abrir filtros avançados"
            className={cn(
              "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors active:scale-95 cursor-pointer",
              activeAdvancedFilterCount > 0
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-card text-foreground"
            )}
          >
            <SlidersHorizontal className="h-[18px] w-[18px]" />
            {activeAdvancedFilterCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                {activeAdvancedFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Type Segmented Pills */}
        <div className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1">
          {(
            [
              { value: "all", label: "Todos" },
              { value: "expense", label: "Despesas" },
              { value: "income", label: "Receitas" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTypeFilter(item.value)}
              className={cn(
                "min-h-[38px] rounded-xl text-[12.5px] font-semibold transition-all cursor-pointer",
                typeFilter === item.value
                  ? "bg-muted text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Horizontal Scrollable Category Chips */}
        <div
          role="tablist"
          aria-label="Filtrar por categoria"
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === "all"}
            onClick={() => setSelectedCategoryId("all")}
            className={cn(
              "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium transition-all active:scale-95 cursor-pointer",
              selectedCategoryId === "all"
                ? "border-accent bg-accent text-accent-foreground font-semibold"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            Todas
          </button>

          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-all active:scale-95 cursor-pointer",
                  active
                    ? "border-accent bg-accent-soft text-foreground font-semibold"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.color }}
                  aria-hidden="true"
                />
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Grouped Transaction List */}
        {!isReady ? (
          <div className="h-[260px] animate-pulse rounded-2xl bg-card border border-border" />
        ) : grouped.length === 0 ? (
          <Card className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-foreground">
              Nenhum lançamento encontrado
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ajuste os filtros ou toque no botão + para adicionar um item.
            </p>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {grouped.map(([dateKey, items]) => (
              <div key={dateKey} className="flex flex-col gap-1.5">
                <h2 className="px-1 text-[12px] font-semibold text-muted-foreground">
                  {formatGroupDateHeader(dateKey, TODAY_REF_DATE)}
                </h2>
                <Card className="overflow-hidden">
                  {items.map((tx, idx) => (
                    <div key={tx.id}>
                      {idx > 0 && <Separator className="ml-[64px] w-auto" />}
                      <TransactionRow
                        transaction={tx}
                        category={categoryMap.get(tx.categoryId)}
                        privacyMode={privacyMode}
                        showDate={false}
                        onSelect={(selected) =>
                          openTransactionDrawer({ transaction: selected })
                        }
                      />
                    </div>
                  ))}
                </Card>
              </div>
            ))}
          </div>
        )}
      </main>

      <ExtratoFilterDrawer
        open={filterDrawerOpen}
        onOpenChange={setFilterDrawerOpen}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        methodFilter={methodFilter}
        onMethodChange={setMethodFilter}
        onReset={() => {
          setTypeFilter("all");
          setStatusFilter("all");
          setMethodFilter("all");
        }}
        filteredCount={filtered.length}
      />
    </>
  );
}
