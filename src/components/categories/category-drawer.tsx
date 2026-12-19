"use client";

import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFinance } from "@/context/finance-context";
import { CATEGORY_COLORS, CATEGORY_ICON_LIST } from "@/lib/icons";
import {
  cn,
  formatCurrencyInputValue,
  generateId,
  parseCurrencyInput,
} from "@/lib/utils";
import type { BudgetBucket, Category, TransactionType } from "@/types/finance";

interface CategoryFormProps {
  editing: Category | null;
  onClose: () => void;
}

function CategoryFormBody({ editing, onClose }: CategoryFormProps) {
  const {
    budgetGoals,
    transactions,
    saveCategory,
    deleteCategory,
    saveBudgetGoal,
    deleteBudgetGoal,
  } = useFinance();

  const existingGoal = editing
    ? budgetGoals.find((g) => g.categoryId === editing.id)
    : undefined;

  const linkedTxCount = editing
    ? transactions.filter((t) => t.categoryId === editing.id).length
    : 0;

  const [name, setName] = useState(editing?.name ?? "");
  const [type, setType] = useState<TransactionType>(editing?.type ?? "expense");
  const [bucket, setBucket] = useState<BudgetBucket>(
    editing?.bucket ?? "essential"
  );
  const [icon, setIcon] = useState(editing?.icon ?? "Home");
  const [color, setColor] = useState(editing?.color ?? CATEGORY_COLORS[0].hex);
  const [limitRaw, setLimitRaw] = useState(
    existingGoal ? formatCurrencyInputValue(existingGoal.monthlyLimit) : ""
  );
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === "income") {
      setBucket("income");
    } else if (bucket === "income") {
      setBucket("essential");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Informe um nome para a categoria.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const resolvedId = editing?.id ?? generateId("cat");
      const resolvedBucket: BudgetBucket =
        type === "income" ? "income" : bucket === "income" ? "wants" : bucket;

      await saveCategory({
        id: resolvedId,
        name: trimmed,
        icon,
        color,
        type,
        bucket: resolvedBucket,
        isDefault: editing?.isDefault ?? false,
        createdAt: editing?.createdAt ?? new Date().toISOString(),
      });

      if (type === "expense") {
        const parsedLimit = parseCurrencyInput(limitRaw);
        if (parsedLimit > 0) {
          await saveBudgetGoal({
            id: existingGoal?.id ?? generateId("goal"),
            categoryId: resolvedId,
            monthlyLimit: parsedLimit,
            updatedAt: new Date().toISOString(),
          });
        } else if (existingGoal) {
          await deleteBudgetGoal(resolvedId);
        }
      } else if (existingGoal) {
        await deleteBudgetGoal(resolvedId);
      }

      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await deleteCategory(editing.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
      {/* Type toggle */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-card-elevated p-1">
        {(
          [
            { value: "expense", label: "Despesa" },
            { value: "income", label: "Receita" },
          ] as const
        ).map((item) => {
          const active = type === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => handleTypeChange(item.value)}
              className={cn(
                "min-h-[42px] rounded-xl text-sm font-semibold transition-all cursor-pointer",
                active && item.value === "expense"
                  ? "bg-expense-soft text-expense"
                  : active && item.value === "income"
                    ? "bg-income-soft text-income"
                    : "text-muted-foreground"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Name */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="cat-name"
          className="text-xs font-medium text-muted-foreground"
        >
          Nome da categoria
        </label>
        <Input
          id="cat-name"
          placeholder="Ex: Educação, Pets, Viagens..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={32}
        />
      </div>

      {/* 50/30/20 Bucket (expenses only) */}
      {type === "expense" && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Grupo na Regra 50/30/20
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { value: "essential", label: "Essencial", sub: "50%" },
                { value: "wants", label: "Desejo", sub: "30%" },
                { value: "savings", label: "Poupança", sub: "20%" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setBucket(opt.value)}
                className={cn(
                  "flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-2 text-center transition-all cursor-pointer",
                  bucket === opt.value
                    ? "border-accent bg-accent-soft text-foreground font-semibold"
                    : "border-border bg-card-elevated text-muted-foreground"
                )}
              >
                <span className="text-xs leading-tight">{opt.label}</span>
                <span className="text-[10px] opacity-75 tabular-nums">
                  {opt.sub}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Optional Monthly Budget Limit */}
      {type === "expense" && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cat-limit"
            className="text-xs font-medium text-muted-foreground"
          >
            Limite mensal opcional (R$)
          </label>
          <Input
            id="cat-limit"
            type="text"
            inputMode="decimal"
            placeholder="Ex: 600,00 (deixe vazio para sem teto)"
            value={limitRaw}
            onChange={(e) => setLimitRaw(e.target.value)}
            className="tabular-nums"
          />
        </div>
      )}

      {/* Color Swatch Picker */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Cor</span>
        <div className="grid grid-cols-5 gap-2.5">
          {CATEGORY_COLORS.map((swatch) => {
            const active = color === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.label}
                onClick={() => setColor(swatch.hex)}
                className={cn(
                  "flex h-11 w-full items-center justify-center rounded-xl border-2 transition-transform active:scale-95 cursor-pointer",
                  active ? "border-foreground scale-[1.03]" : "border-transparent"
                )}
                style={{ backgroundColor: swatch.hex }}
              >
                {active && <Check className="h-4 w-4 text-white drop-shadow" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Icon Picker */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Ícone</span>
        <div className="grid grid-cols-5 gap-2">
          {CATEGORY_ICON_LIST.map((entry) => {
            const Icon = entry.icon;
            const active = icon === entry.name;
            return (
              <button
                key={entry.name}
                type="button"
                aria-label={entry.label}
                onClick={() => setIcon(entry.name)}
                className={cn(
                  "flex h-11 w-full items-center justify-center rounded-xl border transition-all active:scale-95 cursor-pointer",
                  active
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-card-elevated text-muted-foreground hover:text-foreground"
                )}
                style={active ? { color, borderColor: color, backgroundColor: `${color}1F` } : undefined}
              >
                <Icon className="h-[19px] w-[19px]" />
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-expense-soft px-3 py-2 text-xs font-medium text-expense">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={saving} className="mt-1 w-full">
        <Check className="h-4 w-4" />
        {editing ? "Salvar categoria" : "Criar categoria"}
      </Button>

      {editing && (
        <div className="pt-1">
          {!confirmDelete ? (
            <Button
              type="button"
              variant="destructiveSoft"
              disabled={saving}
              onClick={() => setConfirmDelete(true)}
              className="w-full"
            >
              <Trash2 className="h-4 w-4" />
              Excluir categoria
            </Button>
          ) : (
            <div className="flex flex-col gap-2 rounded-2xl border border-expense/30 bg-expense-soft p-3">
              <p className="text-center text-xs font-medium text-expense">
                {linkedTxCount > 0
                  ? `${linkedTxCount} lançamento(s) usam esta categoria e ficarão como "Sem categoria". Confirmar?`
                  : "Remover esta categoria permanentemente?"}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  disabled={saving}
                  onClick={() => void handleDelete()}
                >
                  Confirmar
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}

export function CategoryDrawer({
  open,
  editing,
  nonce,
  onOpenChange,
}: {
  open: boolean;
  editing: Category | null;
  nonce: number;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <div>
            <DrawerTitle>
              {editing ? "Editar categoria" : "Nova categoria"}
            </DrawerTitle>
            <DrawerDescription>
              Personalize ícone, cor, grupo 50/30/20 e teto mensal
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
          {open && (
            <CategoryFormBody
              key={`${editing?.id ?? "new"}-${nonce}`}
              editing={editing}
              onClose={() => onOpenChange(false)}
            />
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
