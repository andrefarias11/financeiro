"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { computeAdvisorReport } from "@/lib/advisor";
import {
  getFinanceRepository,
  validateBackupPayload,
} from "@/lib/repositories";
import type { IFinanceRepository } from "@/lib/repositories/types";
import { getTodayISODate, shiftMonthKey } from "@/lib/utils";
import type {
  AdvisorReport,
  BudgetGoal,
  Category,
  Transaction,
  TransactionType,
} from "@/types/finance";
import type { ToastState } from "@/components/ui/toast-banner";

const PRIVACY_STORAGE_KEY = "pulso-privacy-mode";
const privacyListeners = new Set<() => void>();

function getPrivacySnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PRIVACY_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribePrivacy(cb: () => void): () => void {
  privacyListeners.add(cb);
  return () => {
    privacyListeners.delete(cb);
  };
}

interface TransactionDrawerState {
  open: boolean;
  editing: Transaction | null;
  defaultType: TransactionType;
  nonce: number;
}

interface FinanceContextValue {
  isReady: boolean;
  storageKind: "indexeddb" | "localstorage";
  categories: Category[];
  categoryMap: Map<string, Category>;
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
  selectedMonth: string;
  setSelectedMonth: (monthKey: string) => void;
  shiftMonth: (delta: number) => void;
  monthTransactions: Transaction[];
  previousMonthTransactions: Transaction[];
  advisorReport: AdvisorReport;
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  drawerState: TransactionDrawerState;
  openTransactionDrawer: (options?: {
    transaction?: Transaction | null;
    defaultType?: TransactionType;
  }) => void;
  closeTransactionDrawer: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  saveTransaction: (tx: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  saveCategory: (cat: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveBudgetGoal: (goal: BudgetGoal) => Promise<void>;
  deleteBudgetGoal: (categoryId: string) => Promise<void>;
  exportBackupJson: () => Promise<void>;
  importBackupJson: (file: File) => Promise<void>;
  clearAllData: () => Promise<void>;
  todayDateStr: string;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState["tone"]) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

const DEFAULT_MONTH_KEY = "2026-12";
const DEFAULT_TODAY_STR = "2026-12-19";

export function FinanceProvider({ children }: { children: ReactNode }) {
  const repoRef = useRef<IFinanceRepository | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [storageKind, setStorageKind] = useState<"indexeddb" | "localstorage">("indexeddb");
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgetGoals, setBudgetGoals] = useState<BudgetGoal[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(DEFAULT_MONTH_KEY);
  const [todayDateStr, setTodayDateStr] = useState<string>(DEFAULT_TODAY_STR);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [drawerState, setDrawerState] = useState<TransactionDrawerState>({
    open: false,
    editing: null,
    defaultType: "expense",
    nonce: 0,
  });

  const privacyMode = useSyncExternalStore(
    subscribePrivacy,
    getPrivacySnapshot,
    () => false
  );

  const showToast = useCallback(
    (message: string, tone: ToastState["tone"] = "success") => {
      setToast({ message, tone });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  const syncFromRepo = useCallback(async (repo: IFinanceRepository) => {
    const snap = await repo.getSnapshot();
    setCategories(snap.categories);
    setTransactions(snap.transactions);
    setBudgetGoals(snap.budgetGoals);
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const repo = await getFinanceRepository();
        if (!active) return;
        const today = getTodayISODate();
        setTodayDateStr(today);
        setSelectedMonth(today.slice(0, 7));
        repoRef.current = repo;
        setStorageKind(repo.storageKind);
        await syncFromRepo(repo);
      } catch {
        // Leave ready=true so UI does not spin indefinitely
      } finally {
        if (active) setIsReady(true);
      }
    }
    hydrate();
    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [syncFromRepo]);

  const togglePrivacyMode = useCallback(() => {
    const next = !getPrivacySnapshot();
    try {
      window.localStorage.setItem(PRIVACY_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
    privacyListeners.forEach((l) => l());
  }, []);

  const shiftMonth = useCallback((delta: number) => {
    setSelectedMonth((prev) => shiftMonthKey(prev, delta));
  }, []);

  const openTransactionDrawer = useCallback(
    (options?: { transaction?: Transaction | null; defaultType?: TransactionType }) => {
      setDrawerState((prev) => ({
        open: true,
        editing: options?.transaction ?? null,
        defaultType: options?.transaction?.type ?? options?.defaultType ?? "expense",
        nonce: prev.nonce + 1,
      }));
    },
    []
  );

  const closeTransactionDrawer = useCallback(() => {
    setDrawerState((prev) => ({ ...prev, open: false }));
  }, []);

  const ensureRepo = useCallback(async (): Promise<IFinanceRepository> => {
    if (repoRef.current) return repoRef.current;
    const repo = await getFinanceRepository();
    repoRef.current = repo;
    return repo;
  }, []);

  const saveTransaction = useCallback(
    async (tx: Transaction) => {
      const repo = await ensureRepo();
      await repo.saveTransaction(tx);
      await syncFromRepo(repo);
      showToast(
        drawerState.editing ? "Lançamento atualizado" : "Lançamento salvo"
      );
    },
    [ensureRepo, syncFromRepo, showToast, drawerState.editing]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const repo = await ensureRepo();
      await repo.deleteTransaction(id);
      await syncFromRepo(repo);
      showToast("Lançamento excluído", "info");
    },
    [ensureRepo, syncFromRepo, showToast]
  );

  const saveCategory = useCallback(
    async (cat: Category) => {
      const repo = await ensureRepo();
      await repo.saveCategory(cat);
      await syncFromRepo(repo);
      showToast("Categoria salva");
    },
    [ensureRepo, syncFromRepo, showToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const repo = await ensureRepo();
      await repo.deleteCategory(id);
      await syncFromRepo(repo);
      showToast("Categoria removida", "info");
    },
    [ensureRepo, syncFromRepo, showToast]
  );

  const saveBudgetGoal = useCallback(
    async (goal: BudgetGoal) => {
      const repo = await ensureRepo();
      await repo.saveBudgetGoal(goal);
      await syncFromRepo(repo);
      showToast("Limite mensal atualizado");
    },
    [ensureRepo, syncFromRepo, showToast]
  );

  const deleteBudgetGoal = useCallback(
    async (categoryId: string) => {
      const repo = await ensureRepo();
      await repo.deleteBudgetGoal(categoryId);
      await syncFromRepo(repo);
      showToast("Limite removido", "info");
    },
    [ensureRepo, syncFromRepo, showToast]
  );

  const exportBackupJson = useCallback(async () => {
    try {
      const repo = await ensureRepo();
      const payload = await repo.exportBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `pulso-backup-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("Backup JSON exportado");
    } catch {
      showToast("Falha ao exportar backup", "error");
    }
  }, [ensureRepo, showToast]);

  const importBackupJson = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as unknown;
        const validated = validateBackupPayload(parsed);
        const repo = await ensureRepo();
        await repo.importBackup(validated);
        await syncFromRepo(repo);
        showToast(
          `Importado: ${validated.data.transactions.length} lançamentos`
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erro ao importar arquivo JSON.";
        showToast(message, "error");
      }
    },
    [ensureRepo, syncFromRepo, showToast]
  );

  const clearAllData = useCallback(async () => {
    const repo = await ensureRepo();
    await repo.clearAllData();
    await syncFromRepo(repo);
    setSelectedMonth(todayDateStr.slice(0, 7));
    showToast("Todos os dados foram zerados", "info");
  }, [ensureRepo, syncFromRepo, showToast, todayDateStr]);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const monthTransactions = useMemo(
    () => transactions.filter((t) => t.date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const previousMonthKey = useMemo(
    () => shiftMonthKey(selectedMonth, -1),
    [selectedMonth]
  );

  const previousMonthTransactions = useMemo(
    () => transactions.filter((t) => t.date.startsWith(previousMonthKey)),
    [transactions, previousMonthKey]
  );

  const advisorReport = useMemo(
    () =>
      computeAdvisorReport({
        monthKey: selectedMonth,
        transactions: monthTransactions,
        previousMonthTransactions,
        categories,
        budgetGoals,
        referenceDateStr: todayDateStr,
      }),
    [
      selectedMonth,
      monthTransactions,
      previousMonthTransactions,
      categories,
      budgetGoals,
      todayDateStr,
    ]
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      isReady,
      storageKind,
      categories,
      categoryMap,
      transactions,
      budgetGoals,
      selectedMonth,
      setSelectedMonth,
      shiftMonth,
      monthTransactions,
      previousMonthTransactions,
      advisorReport,
      privacyMode,
      togglePrivacyMode,
      drawerState,
      openTransactionDrawer,
      closeTransactionDrawer,
      settingsOpen,
      setSettingsOpen,
      saveTransaction,
      deleteTransaction,
      saveCategory,
      deleteCategory,
      saveBudgetGoal,
      deleteBudgetGoal,
      exportBackupJson,
      importBackupJson,
      clearAllData,
      todayDateStr,
      toast,
      showToast,
    }),
    [
      isReady,
      storageKind,
      categories,
      categoryMap,
      transactions,
      budgetGoals,
      selectedMonth,
      shiftMonth,
      monthTransactions,
      previousMonthTransactions,
      advisorReport,
      privacyMode,
      togglePrivacyMode,
      drawerState,
      openTransactionDrawer,
      closeTransactionDrawer,
      settingsOpen,
      saveTransaction,
      deleteTransaction,
      saveCategory,
      deleteCategory,
      saveBudgetGoal,
      deleteBudgetGoal,
      exportBackupJson,
      importBackupJson,
      clearAllData,
      todayDateStr,
      toast,
      showToast,
    ]
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance must be used inside FinanceProvider");
  }
  return ctx;
}
