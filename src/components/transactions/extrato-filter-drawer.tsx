"use client";

import { RotateCcw, X } from "lucide-react";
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
import { cn } from "@/lib/utils";
import type {
  PaymentMethod,
  TransactionStatus,
  TransactionType,
} from "@/types/finance";

export type TypeFilter = "all" | TransactionType;
export type StatusFilter = "all" | TransactionStatus;
export type MethodFilter = "all" | PaymentMethod;

interface ExtratoFilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  typeFilter: TypeFilter;
  onTypeChange: (val: TypeFilter) => void;
  statusFilter: StatusFilter;
  onStatusChange: (val: StatusFilter) => void;
  methodFilter: MethodFilter;
  onMethodChange: (val: MethodFilter) => void;
  onReset: () => void;
  filteredCount: number;
}

export function ExtratoFilterDrawer({
  open,
  onOpenChange,
  typeFilter,
  onTypeChange,
  statusFilter,
  onStatusChange,
  methodFilter,
  onMethodChange,
  onReset,
  filteredCount,
}: ExtratoFilterDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <div>
            <DrawerTitle>Filtros avançados</DrawerTitle>
            <DrawerDescription>
              Combine tipo, status e método de pagamento
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Fechar filtros"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <DrawerBody className="flex flex-col gap-5">
          {/* Type */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tipo de lançamento
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "all", label: "Todos" },
                  { value: "expense", label: "Despesas" },
                  { value: "income", label: "Receitas" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onTypeChange(opt.value)}
                  className={cn(
                    "min-h-[44px] rounded-xl border text-xs font-semibold transition-all cursor-pointer",
                    typeFilter === opt.value
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-card-elevated text-muted-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "all", label: "Todos" },
                  { value: "paid", label: "Pagos" },
                  { value: "pending", label: "Pendentes" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onStatusChange(opt.value)}
                  className={cn(
                    "min-h-[44px] rounded-xl border text-xs font-semibold transition-all cursor-pointer",
                    statusFilter === opt.value
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-card-elevated text-muted-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Método de pagamento
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "all", label: "Todos" },
                  { value: "pix", label: "Pix" },
                  { value: "credit", label: "Crédito" },
                  { value: "debit", label: "Débito" },
                  { value: "cash", label: "Dinheiro" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onMethodChange(opt.value)}
                  className={cn(
                    "min-h-[44px] rounded-xl border text-xs font-semibold transition-all cursor-pointer",
                    methodFilter === opt.value
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-card-elevated text-muted-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={onReset}
            >
              <RotateCcw className="h-4 w-4" />
              Limpar
            </Button>
            <Button
              type="button"
              className="flex-[1.6]"
              onClick={() => onOpenChange(false)}
            >
              Ver {filteredCount} {filteredCount === 1 ? "item" : "itens"}
            </Button>
          </div>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
