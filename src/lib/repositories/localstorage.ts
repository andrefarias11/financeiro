import { createInitialSnapshot, isLegacyDemoSeedData } from "@/lib/seed";
import type {
  BackupPayload,
  BudgetGoal,
  Category,
  FinanceSnapshot,
  Transaction,
} from "@/types/finance";
import type { IFinanceRepository } from "./types";

const STORAGE_KEY = "pulso-finance-v1";
const CLEAN_FLAG_KEY = "pulso-clean-start-v2";

export class LocalStorageFinanceRepository implements IFinanceRepository {
  readonly storageKind = "localstorage" as const;

  private read(): FinanceSnapshot | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as FinanceSnapshot;
    } catch {
      return null;
    }
  }

  private write(snapshot: FinanceSnapshot): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    window.localStorage.setItem(CLEAN_FLAG_KEY, "1");
  }

  async initialize(): Promise<void> {
    const existing = this.read();
    if (!existing) {
      this.write(createInitialSnapshot());
      return;
    }

    const migrated = window.localStorage.getItem(CLEAN_FLAG_KEY) === "1";
    if (!migrated) {
      if (isLegacyDemoSeedData(existing.transactions ?? [])) {
        this.write(createInitialSnapshot());
      } else {
        window.localStorage.setItem(CLEAN_FLAG_KEY, "1");
      }
    }
  }

  async getSnapshot(): Promise<FinanceSnapshot> {
    const snapshot = this.read() ?? createInitialSnapshot();
    return {
      categories: snapshot.categories ?? [],
      transactions: [...(snapshot.transactions ?? [])].sort((a, b) =>
        b.date === a.date
          ? b.createdAt.localeCompare(a.createdAt)
          : b.date.localeCompare(a.date)
      ),
      budgetGoals: snapshot.budgetGoals ?? [],
    };
  }

  async saveTransaction(transaction: Transaction): Promise<void> {
    const snapshot = await this.getSnapshot();
    const idx = snapshot.transactions.findIndex((t) => t.id === transaction.id);
    if (idx >= 0) {
      snapshot.transactions[idx] = transaction;
    } else {
      snapshot.transactions.push(transaction);
    }
    this.write(snapshot);
  }

  async deleteTransaction(id: string): Promise<void> {
    const snapshot = await this.getSnapshot();
    snapshot.transactions = snapshot.transactions.filter((t) => t.id !== id);
    this.write(snapshot);
  }

  async saveCategory(category: Category): Promise<void> {
    const snapshot = await this.getSnapshot();
    const idx = snapshot.categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) {
      snapshot.categories[idx] = category;
    } else {
      snapshot.categories.push(category);
    }
    this.write(snapshot);
  }

  async deleteCategory(id: string): Promise<void> {
    const snapshot = await this.getSnapshot();
    snapshot.categories = snapshot.categories.filter((c) => c.id !== id);
    snapshot.budgetGoals = snapshot.budgetGoals.filter((g) => g.categoryId !== id);
    this.write(snapshot);
  }

  async saveBudgetGoal(goal: BudgetGoal): Promise<void> {
    const snapshot = await this.getSnapshot();
    const idx = snapshot.budgetGoals.findIndex((g) => g.categoryId === goal.categoryId);
    if (idx >= 0) {
      snapshot.budgetGoals[idx] = { ...goal, id: snapshot.budgetGoals[idx].id };
    } else {
      snapshot.budgetGoals.push(goal);
    }
    this.write(snapshot);
  }

  async deleteBudgetGoal(categoryId: string): Promise<void> {
    const snapshot = await this.getSnapshot();
    snapshot.budgetGoals = snapshot.budgetGoals.filter((g) => g.categoryId !== categoryId);
    this.write(snapshot);
  }

  async exportBackup(): Promise<BackupPayload> {
    const data = await this.getSnapshot();
    return {
      app: "pulso-finance",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data,
    };
  }

  async importBackup(payload: BackupPayload): Promise<void> {
    this.write(payload.data);
  }

  async clearAllData(): Promise<FinanceSnapshot> {
    const clean = createInitialSnapshot();
    this.write(clean);
    return clean;
  }
}
