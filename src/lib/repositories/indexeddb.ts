import { createSeedSnapshot } from "@/lib/seed";
import type {
  BackupPayload,
  BudgetGoal,
  Category,
  FinanceSnapshot,
  Transaction,
} from "@/types/finance";
import type { IFinanceRepository } from "./types";

const DB_NAME = "pulso-finance-db";
const DB_VERSION = 1;

const STORE_CATEGORIES = "categories";
const STORE_TRANSACTIONS = "transactions";
const STORE_BUDGET_GOALS = "budgetGoals";
const STORE_META = "meta";

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request error"));
  });
}

function transactionComplete(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction error"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

export class IndexedDBFinanceRepository implements IFinanceRepository {
  readonly storageKind = "indexeddb" as const;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_CATEGORIES)) {
          db.createObjectStore(STORE_CATEGORIES, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_TRANSACTIONS)) {
          const txStore = db.createObjectStore(STORE_TRANSACTIONS, { keyPath: "id" });
          txStore.createIndex("by_date", "date", { unique: false });
          txStore.createIndex("by_category", "categoryId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_BUDGET_GOALS)) {
          const goalStore = db.createObjectStore(STORE_BUDGET_GOALS, { keyPath: "id" });
          goalStore.createIndex("by_category", "categoryId", { unique: true });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: "key" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        this.dbPromise = null;
        reject(request.error ?? new Error("Failed to open IndexedDB"));
      };
    });

    return this.dbPromise;
  }

  async initialize(): Promise<void> {
    const db = await this.openDB();
    const checkTx = db.transaction(STORE_META, "readonly");
    const seededRecord = (await requestToPromise(
      checkTx.objectStore(STORE_META).get("seeded")
    )) as { key: string; value: boolean } | undefined;

    if (seededRecord?.value) return;

    await this.replaceSnapshot(createSeedSnapshot());
  }

  private async replaceSnapshot(snapshot: FinanceSnapshot): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction(
      [STORE_CATEGORIES, STORE_TRANSACTIONS, STORE_BUDGET_GOALS, STORE_META],
      "readwrite"
    );

    const catStore = tx.objectStore(STORE_CATEGORIES);
    const txStore = tx.objectStore(STORE_TRANSACTIONS);
    const goalStore = tx.objectStore(STORE_BUDGET_GOALS);
    const metaStore = tx.objectStore(STORE_META);

    catStore.clear();
    txStore.clear();
    goalStore.clear();

    for (const c of snapshot.categories) catStore.put(c);
    for (const t of snapshot.transactions) txStore.put(t);
    for (const g of snapshot.budgetGoals) goalStore.put(g);
    metaStore.put({ key: "seeded", value: true, updatedAt: new Date().toISOString() });

    await transactionComplete(tx);
  }

  async getSnapshot(): Promise<FinanceSnapshot> {
    const db = await this.openDB();
    const tx = db.transaction(
      [STORE_CATEGORIES, STORE_TRANSACTIONS, STORE_BUDGET_GOALS],
      "readonly"
    );

    const [categories, transactions, budgetGoals] = await Promise.all([
      requestToPromise<Category[]>(tx.objectStore(STORE_CATEGORIES).getAll()),
      requestToPromise<Transaction[]>(tx.objectStore(STORE_TRANSACTIONS).getAll()),
      requestToPromise<BudgetGoal[]>(tx.objectStore(STORE_BUDGET_GOALS).getAll()),
    ]);

    return {
      categories: categories ?? [],
      transactions: (transactions ?? []).sort((a, b) =>
        b.date === a.date
          ? b.createdAt.localeCompare(a.createdAt)
          : b.date.localeCompare(a.date)
      ),
      budgetGoals: budgetGoals ?? [],
    };
  }

  async saveTransaction(transaction: Transaction): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction(STORE_TRANSACTIONS, "readwrite");
    tx.objectStore(STORE_TRANSACTIONS).put(transaction);
    await transactionComplete(tx);
  }

  async deleteTransaction(id: string): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction(STORE_TRANSACTIONS, "readwrite");
    tx.objectStore(STORE_TRANSACTIONS).delete(id);
    await transactionComplete(tx);
  }

  async saveCategory(category: Category): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction(STORE_CATEGORIES, "readwrite");
    tx.objectStore(STORE_CATEGORIES).put(category);
    await transactionComplete(tx);
  }

  async deleteCategory(id: string): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction([STORE_CATEGORIES, STORE_BUDGET_GOALS], "readwrite");
    tx.objectStore(STORE_CATEGORIES).delete(id);

    const goalStore = tx.objectStore(STORE_BUDGET_GOALS);
    const goalIndex = goalStore.index("by_category");
    const matchingGoal = (await requestToPromise(goalIndex.get(id))) as BudgetGoal | undefined;
    if (matchingGoal) {
      goalStore.delete(matchingGoal.id);
    }

    await transactionComplete(tx);
  }

  async saveBudgetGoal(goal: BudgetGoal): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction(STORE_BUDGET_GOALS, "readwrite");
    const store = tx.objectStore(STORE_BUDGET_GOALS);
    const existing = (await requestToPromise(
      store.index("by_category").get(goal.categoryId)
    )) as BudgetGoal | undefined;

    if (existing && existing.id !== goal.id) {
      store.delete(existing.id);
    }
    store.put(existing ? { ...goal, id: existing.id } : goal);
    await transactionComplete(tx);
  }

  async deleteBudgetGoal(categoryId: string): Promise<void> {
    const db = await this.openDB();
    const tx = db.transaction(STORE_BUDGET_GOALS, "readwrite");
    const store = tx.objectStore(STORE_BUDGET_GOALS);
    const existing = (await requestToPromise(
      store.index("by_category").get(categoryId)
    )) as BudgetGoal | undefined;

    if (existing) {
      store.delete(existing.id);
    }
    await transactionComplete(tx);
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
    await this.replaceSnapshot(payload.data);
  }

  async resetToSeed(): Promise<FinanceSnapshot> {
    const seed = createSeedSnapshot();
    await this.replaceSnapshot(seed);
    return seed;
  }
}
