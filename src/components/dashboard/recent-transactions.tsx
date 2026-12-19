"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionRow } from "@/components/shared/transaction-row";
import { Separator } from "@/components/ui/separator";
import { useFinance } from "@/context/finance-context";

export function RecentTransactions() {
  const { monthTransactions, categoryMap, privacyMode, openTransactionDrawer } =
    useFinance();

  const recent = monthTransactions.slice(0, 5);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between gap-2 pb-2">
        <CardTitle>Últimos lançamentos</CardTitle>
        <Link
          href="/extrato"
          className="inline-flex min-h-[36px] items-center gap-0.5 rounded-full px-2.5 text-[12.5px] font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          Ver tudo
          <ChevronRight className="h-4 w-4" />
        </Link>
      </CardHeader>

      {recent.length === 0 ? (
        <div className="px-4 pb-6 pt-2 text-center">
          <p className="text-sm font-medium text-foreground">
            Sem lançamentos no período
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Use o botão + para registrar receitas ou despesas.
          </p>
        </div>
      ) : (
        <div className="pb-1">
          {recent.map((tx, idx) => (
            <div key={tx.id}>
              {idx > 0 && <Separator className="ml-[64px] w-auto" />}
              <TransactionRow
                transaction={tx}
                category={categoryMap.get(tx.categoryId)}
                privacyMode={privacyMode}
                onSelect={(selected) =>
                  openTransactionDrawer({ transaction: selected })
                }
              />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
