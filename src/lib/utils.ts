import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BudgetBucket, PaymentMethod } from "@/types/finance";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const BRL_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number, privacyMode = false): string {
  if (privacyMode) {
    return "R$ •••••";
  }
  const safeValue = Number.isFinite(value) ? value : 0;
  return BRL_FORMATTER.format(safeValue);
}

export function formatCompactCurrency(
  value: number,
  privacyMode = false
): string {
  if (privacyMode) return "R$ •••";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1000) {
    const k = abs / 1000;
    const formatted = k % 1 === 0 ? k.toFixed(0) : k.toFixed(1).replace(".", ",");
    return `${sign}R$ ${formatted}k`;
  }
  return `${sign}R$ ${Math.round(abs)}`;
}

export function formatCurrencyInputValue(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return value.toFixed(2).replace(".", ",");
}

/**
 * Parses Brazilian or international decimal strings safely:
 * "1.250,50" -> 1250.5, "1250.50" -> 1250.5, "49,9" -> 49.9
 */
export function parseCurrencyInput(raw: string): number {
  const cleaned = raw.replace(/[^\d.,-]/g, "").trim();
  if (!cleaned) return 0;

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");

  let normalized = cleaned;
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      // 1.250,50 -> remove dots, replace comma with dot
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      // 1,250.50 -> remove commas
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (lastComma > -1) {
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (lastDot > -1) {
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      normalized = cleaned.replace(/\./g, "");
    } else if (parts[1] && parts[1].length === 3 && parts[0].length <= 3) {
      // Likely thousands separator e.g. "1.200"
      normalized = cleaned.replace(/\./g, "");
    }
  }

  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100) / 100;
}

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
] as const;

const MONTH_SHORT_NAMES = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;

const WEEKDAY_NAMES = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

/** Always parses YYYY-MM-DD manually to avoid UTC timezone drift. */
export function parseISODateParts(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = dateStr.split("-").map(Number);
  return {
    year: Number.isFinite(y) ? y : 2026,
    month: Number.isFinite(m) && m >= 1 && m <= 12 ? m : 1,
    day: Number.isFinite(d) && d >= 1 && d <= 31 ? d : 1,
  };
}

export function getDaysInMonth(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

export function parseMonthKey(monthKey: string): { year: number; month: number } {
  const [y, m] = monthKey.split("-").map(Number);
  return {
    year: Number.isFinite(y) ? y : 2026,
    month: Number.isFinite(m) && m >= 1 && m <= 12 ? m : 12,
  };
}

export function formatMonthLabel(monthKey: string): string {
  const { year, month } = parseMonthKey(monthKey);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function formatShortMonthLabel(monthKey: string): string {
  const { year, month } = parseMonthKey(monthKey);
  const label = MONTH_SHORT_NAMES[month - 1];
  return `${label.charAt(0).toUpperCase()}${label.slice(1)}/${String(year).slice(2)}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const { year, month } = parseMonthKey(monthKey);
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return `${String(nextYear).padStart(4, "0")}-${String(nextMonth).padStart(2, "0")}`;
}

export function formatShortDatePT(dateStr: string): string {
  const { month, day } = parseISODateParts(dateStr);
  return `${String(day).padStart(2, "0")} ${MONTH_SHORT_NAMES[month - 1]}`;
}

export function formatGroupDateHeader(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) return "Hoje";

  const today = parseISODateParts(todayStr);
  const target = parseISODateParts(dateStr);
  const todayUTC = Date.UTC(today.year, today.month - 1, today.day);
  const targetUTC = Date.UTC(target.year, target.month - 1, target.day);
  const diffDays = Math.round((todayUTC - targetUTC) / 86_400_000);

  if (diffDays === 1) return "Ontem";
  if (diffDays === -1) return "Amanhã";

  const weekday = new Date(targetUTC).getUTCDay();
  return `${WEEKDAY_NAMES[weekday]}, ${String(target.day).padStart(2, "0")} ${MONTH_SHORT_NAMES[target.month - 1]}`;
}

export function getTodayISODate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "pix":
      return "Pix";
    case "credit":
      return "Crédito";
    case "debit":
      return "Débito";
    case "cash":
      return "Dinheiro";
  }
}

export function getBucketLabel(bucket: BudgetBucket): string {
  switch (bucket) {
    case "essential":
      return "Essenciais (50%)";
    case "wants":
      return "Desejos (30%)";
    case "savings":
      return "Investimentos (20%)";
    case "income":
      return "Receitas";
  }
}

export function getBucketShortLabel(bucket: BudgetBucket): string {
  switch (bucket) {
    case "essential":
      return "Essencial · 50%";
    case "wants":
      return "Desejo · 30%";
    case "savings":
      return "Poupança · 20%";
    case "income":
      return "Receita";
  }
}

export function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
