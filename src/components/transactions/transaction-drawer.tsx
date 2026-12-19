"use client";

import { useState } from "react";
import { Trash2, X, Check } from "lucide-react";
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
import { CategoryIconBadge } from "@/components/shared/category-icon-badge";
import { useFinance } from "@/context/finance-context";
import {
  cn,
  formatCurrencyInputValue,
  generateId,
  parseCurrencyInput,
} from "@/lib/utils";
import type {
  PaymentMethod,
  Transaction,
  TransactionStatus,
  TransactionType,
} from "@/types/finance";

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "pix", label: "Pix" },
  { value: "credit", label: "Crédito" },
  { value: "debit", label: "Débito" },
  { value: "cash", label: "Dinheiro" },
];

function getDefaultDateForMonth(
  monthKey: string,
  todayDateStr: string
): string {
  if (todayDateStr.startsWith(monthKey)) return todayDateStr;
  return `${monthKey}-01`;
}

interface FormBodyProps {
  editing: Transaction | null;
  initialType: TransactionType;
  selectedMonth: string;
  todayDateStr: string;
  onClose: () => void;
}

function TransactionFormBody({
  editing,
  initialType,
  selectedMonth,
  todayDateStr,
  onClose,
}: FormBodyProps) {
  const { categories, saveTransaction, deleteTransaction } = useFinance();

  const [type, setType] = useState<TransactionType>(editing?.type ?? initialType);
  const [amountRaw, setAmountRaw] = useState<string>(
    editing ? formatCurrencyInputValue(editing.amount) : ""
  );
  const [description, setDescription] = useState<string>(
    editing?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState<string>(() => {
    if (editing?.categoryId) return editing.categoryId;
    return (
      categories.find((c) => c.type === (editing?.type ?? initialType))?.id ?? ""
    );
  });
  const [date, setDate] = useState<string>(
    editing?.date ?? getDefaultDateForMonth(selectedMonth, todayDateStr)
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    editing?.paymentMethod ?? "pix"
  );
  const [status, setStatus] = useState<TransactionStatus>(
    editing?.status ?? "paid"
  );
  const [notes, setNotes] = useState<string>(editing?.notes ?? "");
  const [error, setError] = useState<string>("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matchesCurrent = categories.some(
      (c) => c.id === categoryId && c.type === nextType
    );
    if (!matchesCurrent) {
      const first = categories.find((c) => c.type === nextType);
      setCategoryId(first?.id ?? "");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseCurrencyInput(amountRaw);
    if (amount <= 0) {
      setError("Informe um valor maior que zero.");
      return;
    }
    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setError("Informe uma descrição para o lançamento.");
      return;
    }
    const resolvedCategoryId =
      categoryId || filteredCategories[0]?.id || "";
    if (!resolvedCategoryId) {
      setError("Selecione uma categoria.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError("Selecione uma data válida.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const tx: Transaction = {
        id: editing?.id ?? generateId("tx"),
        type,
        amount,
        description: trimmedDesc,
        categoryId: resolvedCategoryId,
        date,
        paymentMethod,
        status,
        notes: notes.trim() || undefined,
        createdAt: editing?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };
      await saveTransaction(tx);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    setSubmitting(true);
    try {
      await deleteTransaction(editing.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
      {/* Segmented Toggle: Despesa | Receita */}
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
                  ? "bg-expense-soft text-expense shadow-sm"
                  : active && item.value === "income"
                    ? "bg-income-soft text-income shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Prominent Amount Input */}
      <div className="flex flex-col gap-1.5 rounded-2xl border border-border bg-card-elevated px-4 py-3">
        <label
          htmlFor="tx-amount"
          className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Valor
        </label>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-lg font-semibold",
              type === "income" ? "text-income" : "text-expense"
            )}
          >
            R$
          </span>
          <input
            id="tx-amount"
            name="amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0,00"
            value={amountRaw}
            onChange={(e) => setAmountRaw(e.target.value)}
            className="w-full bg-transparent text-3xl font-bold tracking-tight text-foreground placeholder:text-muted-foreground/45 tabular-nums focus:outline-none"
          />
        </div>
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="tx-description"
          className="text-xs font-medium text-muted-foreground"
        >
          Descrição
        </label>
        <Input
          id="tx-description"
          name="description"
          placeholder="Ex: Supermercado, Salário, Uber..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={80}
        />
      </div>

      {/* Visual Category Grid */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Categoria
        </span>
        <div className="grid grid-cols-3 gap-2">
          {filteredCategories.map((cat) => {
            const selected = cat.id === categoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={cn(
                  "flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2 text-center transition-all active:scale-[0.97] cursor-pointer",
                  selected
                    ? "border-accent bg-accent-soft text-foreground shadow-sm"
                    : "border-border bg-card-elevated text-muted-foreground hover:text-foreground"
                )}
              >
                <CategoryIconBadge
                  iconName={cat.icon}
                  color={cat.color}
                  size="sm"
                />
                <span className="w-full truncate text-[11px] font-medium leading-tight">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date & Status */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="tx-date"
            className="text-xs font-medium text-muted-foreground"
          >
            Data
          </label>
          <Input
            id="tx-date"
            name="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="tabular-nums"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Status
          </span>
          <div className="grid min-h-[44px] grid-cols-2 gap-1 rounded-xl border border-border bg-card-elevated p-1">
            {(
              [
                { value: "paid", label: "Pago" },
                { value: "pending", label: "Pend." },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatus(opt.value)}
                className={cn(
                  "rounded-lg text-xs font-semibold transition-all cursor-pointer",
                  status === opt.value
                    ? opt.value === "paid"
                      ? "bg-income-soft text-income"
                      : "bg-warning-soft text-warning"
                    : "text-muted-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Método de pagamento
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {PAYMENT_METHODS.map((pm) => {
            const active = paymentMethod === pm.value;
            return (
              <button
                key={pm.value}
                type="button"
                onClick={() => setPaymentMethod(pm.value)}
                className={cn(
                  "min-h-[44px] rounded-xl border px-1 text-xs font-medium transition-all active:scale-[0.97] cursor-pointer",
                  active
                    ? "border-accent bg-accent-soft text-accent font-semibold"
                    : "border-border bg-card-elevated text-muted-foreground hover:text-foreground"
                )}
              >
                {pm.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="tx-notes"
          className="text-xs font-medium text-muted-foreground"
        >
          Observações (opcional)
        </label>
        <Input
          id="tx-notes"
          name="notes"
          placeholder="Detalhes ou lembrete"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={140}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-expense-soft px-3 py-2 text-xs font-medium text-expense"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="mt-1 w-full"
      >
        <Check className="h-4 w-4" />
        {editing ? "Salvar alterações" : "Adicionar lançamento"}
      </Button>

      {editing && (
        <div className="pt-1">
          {!confirmDelete ? (
            <Button
              type="button"
              variant="destructiveSoft"
              className="w-full"
              disabled={submitting}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="h-4 w-4" />
              Excluir lançamento
            </Button>
          ) : (
            <div className="flex flex-col gap-2 rounded-2xl border border-expense/30 bg-expense-soft p-3">
              <p className="text-center text-xs font-medium text-expense">
                Tem certeza que deseja excluir este lançamento?
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  disabled={submitting}
                  onClick={() => void handleDelete()}
                >
                  Confirmar exclusão
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}

export function TransactionDrawer() {
  const { drawerState, closeTransactionDrawer, selectedMonth, todayDateStr } =
    useFinance();
  const isEditing = Boolean(drawerState.editing);

  return (
    <Drawer
      open={drawerState.open}
      onOpenChange={(open) => {
        if (!open) closeTransactionDrawer();
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <div className="min-w-0">
            <DrawerTitle>
              {isEditing ? "Editar lançamento" : "Novo lançamento"}
            </DrawerTitle>
            <DrawerDescription>
              {isEditing
                ? "Atualize os dados ou remova o registro"
                : "Cadastro rápido com atualização imediata do saldo"}
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Fechar"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <DrawerBody>
          {drawerState.open && (
            <TransactionFormBody
              key={`${drawerState.editing?.id ?? "new"}-${drawerState.nonce}`}
              editing={drawerState.editing}
              initialType={drawerState.defaultType}
              selectedMonth={selectedMonth}
              todayDateStr={todayDateStr}
              onClose={closeTransactionDrawer}
            />
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
