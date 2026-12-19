"use client";

import { useMemo, useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { MonthHeader } from "@/components/layout/month-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CategoryIconBadge } from "@/components/shared/category-icon-badge";
import { BackupActions } from "@/components/shared/backup-actions";
import { CategoryDrawer } from "@/components/categories/category-drawer";
import { useFinance } from "@/context/finance-context";
import { formatCurrency } from "@/lib/utils";
import type { BudgetBucket, Category } from "@/types/finance";

const BUCKET_GROUPS: {
  bucket: BudgetBucket;
  title: string;
  subtitle: string;
}[] = [
  {
    bucket: "essential",
    title: "Essenciais (50%)",
    subtitle: "Custos indispensáveis do dia a dia",
  },
  {
    bucket: "wants",
    title: "Desejos (30%)",
    subtitle: "Estilo de vida, lazer e compras livres",
  },
  {
    bucket: "savings",
    title: "Investimentos & Poupança (20%)",
    subtitle: "Aportes e reserva de emergência",
  },
  {
    bucket: "income",
    title: "Receitas",
    subtitle: "Entradas fixas e rendas extras",
  },
];

export default function CategoriasPage() {
  const { isReady, categories, budgetGoals, privacyMode } = useFinance();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [nonce, setNonce] = useState(0);

  const goalMap = useMemo(
    () => new Map(budgetGoals.map((g) => [g.categoryId, g.monthlyLimit])),
    [budgetGoals]
  );

  const openNew = () => {
    setEditing(null);
    setNonce((n) => n + 1);
    setDrawerOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setNonce((n) => n + 1);
    setDrawerOpen(true);
  };

  return (
    <>
      <MonthHeader title="Categorias" showMonthSwitcher={false} />

      <main className="flex flex-col gap-4 px-4 pt-3.5 pb-tabbar animate-fade-up">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] text-muted-foreground">
            {categories.length} categorias organizadas na regra 50/30/20
          </p>
          <Button type="button" size="sm" onClick={openNew} className="shrink-0 rounded-full px-3.5">
            <Plus className="h-4 w-4" />
            Nova
          </Button>
        </div>

        {!isReady ? (
          <div className="h-[320px] animate-pulse rounded-2xl bg-card border border-border" />
        ) : (
          <div className="flex flex-col gap-4">
            {BUCKET_GROUPS.map((group) => {
              const items = categories.filter((c) => c.bucket === group.bucket);
              if (items.length === 0) return null;

              return (
                <Card key={group.bucket} className="overflow-hidden">
                  <CardHeader className="pb-1">
                    <CardTitle>{group.title}</CardTitle>
                    <CardDescription>{group.subtitle}</CardDescription>
                  </CardHeader>

                  <div className="pb-1">
                    {items.map((cat, idx) => {
                      const limit = goalMap.get(cat.id);
                      return (
                        <div key={cat.id}>
                          {idx > 0 && <Separator className="ml-[64px] w-auto" />}
                          <button
                            type="button"
                            onClick={() => openEdit(cat)}
                            className="flex min-h-[58px] w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/40 active:bg-muted/60 cursor-pointer"
                          >
                            <CategoryIconBadge
                              iconName={cat.icon}
                              color={cat.color}
                              size="md"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14.5px] font-medium text-foreground">
                                {cat.name}
                              </p>
                              <p className="truncate text-[12px] text-muted-foreground tabular-nums">
                                {cat.type === "income"
                                  ? "Entrada"
                                  : limit
                                    ? `Limite: ${formatCurrency(limit, privacyMode)}/mês`
                                    : "Sem limite mensal"}
                              </p>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              );
            })}

            {/* Backup & Local Persistence Section */}
            <Card>
              <CardHeader>
                <CardTitle>Backup & Dados Locais</CardTitle>
                <CardDescription>
                  Exporte ou importe um arquivo JSON para manter cópia segura
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BackupActions />
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <CategoryDrawer
        open={drawerOpen}
        editing={editing}
        nonce={nonce}
        onOpenChange={setDrawerOpen}
      />
    </>
  );
}
