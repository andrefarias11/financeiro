import type { Category, FinanceSnapshot, Transaction } from "@/types/finance";

const SEED_CREATED = "2026-11-01T12:00:00.000Z";

export const SEED_CATEGORIES: Category[] = [
  // Essenciais (50%)
  {
    id: "cat_moradia",
    name: "Moradia",
    icon: "Home",
    color: "#0EA5E9",
    type: "expense",
    bucket: "essential",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_alimentacao",
    name: "Alimentação",
    icon: "Utensils",
    color: "#F59E0B",
    type: "expense",
    bucket: "essential",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_transporte",
    name: "Transporte",
    icon: "Car",
    color: "#3B82F6",
    type: "expense",
    bucket: "essential",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_saude",
    name: "Saúde",
    icon: "HeartPulse",
    color: "#14B8A6",
    type: "expense",
    bucket: "essential",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_contas",
    name: "Contas & Utilidades",
    icon: "Zap",
    color: "#64748B",
    type: "expense",
    bucket: "essential",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  // Desejos (30%)
  {
    id: "cat_lazer",
    name: "Lazer",
    icon: "Film",
    color: "#F43F5E",
    type: "expense",
    bucket: "wants",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_compras",
    name: "Compras",
    icon: "ShoppingBag",
    color: "#F97316",
    type: "expense",
    bucket: "wants",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_assinaturas",
    name: "Assinaturas",
    icon: "Tv",
    color: "#EC4899",
    type: "expense",
    bucket: "wants",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  // Investimentos / Poupança (20%)
  {
    id: "cat_investimentos",
    name: "Investimentos",
    icon: "TrendingUp",
    color: "#10B981",
    type: "expense",
    bucket: "savings",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  // Receitas
  {
    id: "cat_salario",
    name: "Salário",
    icon: "Briefcase",
    color: "#10B981",
    type: "income",
    bucket: "income",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
  {
    id: "cat_freelance",
    name: "Freelance & Extras",
    icon: "Wallet",
    color: "#84CC16",
    type: "income",
    bucket: "income",
    isDefault: true,
    createdAt: SEED_CREATED,
  },
];

export function createInitialSnapshot(): FinanceSnapshot {
  return {
    categories: SEED_CATEGORIES.map((c) => ({ ...c })),
    transactions: [],
    budgetGoals: [],
  };
}

/**
 * Identifies untouched demo transactions from the original v1 seed so browsers
 * that already loaded v1 can be auto-cleaned once without affecting real entries.
 */
export function isLegacyDemoSeedData(transactions: Transaction[]): boolean {
  if (transactions.length === 0) return false;
  return transactions.every(
    (t) => t.id.startsWith("tx_nov_") || t.id.startsWith("tx_dec_")
  );
}
