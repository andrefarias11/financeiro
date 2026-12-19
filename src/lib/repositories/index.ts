import type {
  BackupPayload,
  BudgetBucket,
  BudgetGoal,
  Category,
  PaymentMethod,
  Transaction,
  TransactionStatus,
  TransactionType,
} from "@/types/finance";
import { IndexedDBFinanceRepository } from "./indexeddb";
import { LocalStorageFinanceRepository } from "./localstorage";
import type { IFinanceRepository } from "./types";

let repoPromise: Promise<IFinanceRepository> | null = null;

/**
 * Returns the initialized offline-first repository singleton.
 * Uses IndexedDB as primary engine with transparent LocalStorage fallback.
 * Swap this factory later to connect Supabase / PostgreSQL.
 */
export function getFinanceRepository(): Promise<IFinanceRepository> {
  if (repoPromise) return repoPromise;

  repoPromise = (async () => {
    if (typeof window === "undefined") {
      throw new Error("Repository can only be initialized in the browser.");
    }

    if ("indexedDB" in window && window.indexedDB) {
      try {
        const idbRepo = new IndexedDBFinanceRepository();
        await idbRepo.initialize();
        return idbRepo;
      } catch {
        // Private browsing or blocked IndexedDB -> fall back gracefully
      }
    }

    const lsRepo = new LocalStorageFinanceRepository();
    await lsRepo.initialize();
    return lsRepo;
  })();

  return repoPromise;
}

const VALID_TYPES = new Set<TransactionType>(["expense", "income"]);
const VALID_METHODS = new Set<PaymentMethod>(["pix", "credit", "debit", "cash"]);
const VALID_STATUSES = new Set<TransactionStatus>(["paid", "pending"]);
const VALID_BUCKETS = new Set<BudgetBucket>(["essential", "wants", "savings", "income"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCategory(value: unknown): value is Category {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.icon === "string" &&
    typeof value.color === "string" &&
    VALID_TYPES.has(value.type as TransactionType) &&
    VALID_BUCKETS.has(value.bucket as BudgetBucket) &&
    typeof value.createdAt === "string"
  );
}

function isValidTransaction(value: unknown): value is Transaction {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    VALID_TYPES.has(value.type as TransactionType) &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.description === "string" &&
    typeof value.categoryId === "string" &&
    typeof value.date === "string" &&
    ISO_DATE_RE.test(value.date) &&
    VALID_METHODS.has(value.paymentMethod as PaymentMethod) &&
    VALID_STATUSES.has(value.status as TransactionStatus) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isValidBudgetGoal(value: unknown): value is BudgetGoal {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.categoryId === "string" &&
    typeof value.monthlyLimit === "number" &&
    Number.isFinite(value.monthlyLimit) &&
    value.monthlyLimit > 0 &&
    typeof value.updatedAt === "string"
  );
}

export function validateBackupPayload(raw: unknown): BackupPayload {
  if (!isRecord(raw)) {
    throw new Error("Arquivo inválido: formato JSON não reconhecido.");
  }

  // Accept either wrapped BackupPayload or raw FinanceSnapshot
  const dataNode = isRecord(raw.data) ? raw.data : raw;

  if (
    !Array.isArray(dataNode.categories) ||
    !Array.isArray(dataNode.transactions) ||
    !Array.isArray(dataNode.budgetGoals)
  ) {
    throw new Error(
      "Backup incompleto: esperado categorias, lançamentos e limites."
    );
  }

  const categories = dataNode.categories.filter(isValidCategory);
  const transactions = dataNode.transactions.filter(isValidTransaction);
  const budgetGoals = dataNode.budgetGoals.filter(isValidBudgetGoal);

  if (categories.length === 0) {
    throw new Error("Nenhuma categoria válida encontrada no arquivo de backup.");
  }

  return {
    app: "pulso-finance",
    schemaVersion: 1,
    exportedAt:
      typeof raw.exportedAt === "string"
        ? raw.exportedAt
        : new Date().toISOString(),
    data: {
      categories,
      transactions,
      budgetGoals,
    },
  };
}
