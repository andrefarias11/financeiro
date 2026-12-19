import type {
  BackupPayload,
  BudgetGoal,
  Category,
  FinanceSnapshot,
  Transaction,
} from "@/types/finance";

export interface IFinanceRepository {
  readonly storageKind: "indexeddb" | "localstorage";
  initialize(): Promise<void>;
  getSnapshot(): Promise<FinanceSnapshot>;
  saveTransaction(transaction: Transaction): Promise<void>;
  deleteTransaction(id: string): Promise<void>;
  saveCategory(category: Category): Promise<void>;
  deleteCategory(id: string): Promise<void>;
  saveBudgetGoal(goal: BudgetGoal): Promise<void>;
  deleteBudgetGoal(categoryId: string): Promise<void>;
  exportBackup(): Promise<BackupPayload>;
  importBackup(payload: BackupPayload): Promise<void>;
  clearAllData(): Promise<FinanceSnapshot>;
}
