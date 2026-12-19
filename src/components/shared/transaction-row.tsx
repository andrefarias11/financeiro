"use client";

import { Clock } from "lucide-react";
import { CategoryIconBadge } from "@/components/shared/category-icon-badge";
import {
  cn,
  formatCurrency,
  formatShortDatePT,
  getPaymentMethodLabel,
} from "@/lib/utils";
import type { Category, Transaction } from "@/types/finance";

interface TransactionRowProps {
  transaction: Transaction;
  category?: Category;
  privacyMode: boolean;
  onSelect: (tx: Transaction) => void;
  showDate?: boolean;
}

export function TransactionRow({
  transaction,
  category,
  privacyMode,
  onSelect,
  showDate = true,
}: TransactionRowProps) {
  const isIncome = transaction.type === "income";
  const sign = isIncome ? "+" : "-";
  const categoryName = category?.name ?? "Sem categoria";

  return (
    <button
      type="button"
      onClick={() => onSelect(transaction)}
      className="flex min-h-[60px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors active:bg-muted/60 hover:bg-muted/40 cursor-pointer"
    >
      <CategoryIconBadge
        iconName={category?.icon}
        color={category?.color ?? "#64748B"}
        size="md"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[14.5px] font-medium text-foreground">
            {transaction.description}
          </span>
          {transaction.status === "pending" && (
            <span
              className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-warning-soft px-1.5 py-0.5 text-[10px] font-semibold text-warning"
              title="Pendente"
            >
              <Clock className="h-2.5 w-2.5" />
              Pend.
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
          {categoryName} · {getPaymentMethodLabel(transaction.paymentMethod)}
          {showDate ? ` · ${formatShortDatePT(transaction.date)}` : ""}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <span
          className={cn(
            "tabular-nums text-[14.5px] font-semibold tracking-tight",
            isIncome ? "text-income" : "text-foreground"
          )}
        >
          {privacyMode
            ? formatCurrency(transaction.amount, true)
            : `${sign} ${formatCurrency(transaction.amount, false)}`}
        </span>
      </div>
    </button>
  );
}
