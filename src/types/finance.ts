export type TransactionType = "expense" | "income";

export type PaymentMethod = "pix" | "credit" | "debit" | "cash";

export type TransactionStatus = "paid" | "pending";

export type BudgetBucket = "essential" | "wants" | "savings" | "income";

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  bucket: BudgetBucket;
  isDefault?: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  /** Date formatted strictly as YYYY-MM-DD (no timezone offset). */
  date: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetGoal {
  id: string;
  categoryId: string;
  monthlyLimit: number;
  updatedAt: string;
}

export interface FinanceSnapshot {
  categories: Category[];
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
}

export interface BackupPayload {
  app: "pulso-finance";
  schemaVersion: 1;
  exportedAt: string;
  data: FinanceSnapshot;
}

export interface Rule503020Item {
  bucket: "essential" | "wants" | "savings";
  label: string;
  subtitle: string;
  idealPct: number;
  actualPct: number;
  actualAmount: number;
  idealAmount: number;
  deltaPct: number;
  status: "good" | "warning" | "over";
  investedAmount?: number;
  freeSurplus?: number;
}

export interface CategoryBudgetStatus {
  category: Category;
  spent: number;
  limit: number | null;
  pct: number | null;
  status: "ok" | "warning" | "exceeded" | "unbounded";
}

export type InsightTone = "positive" | "warning" | "critical" | "info";

export interface AdvisorInsight {
  id: string;
  title: string;
  description: string;
  metric?: string;
  tone: InsightTone;
  icon: "percent" | "trend-up" | "trend-down" | "forecast" | "alert" | "clock" | "sparkles";
}

export interface ScoreBreakdown {
  savingsScore: number; // out of 40
  rule503020Score: number; // out of 30
  budgetControlScore: number; // out of 20
  punctualityScore: number; // out of 10
}

export interface AdvisorReport {
  monthKey: string;
  hasData: boolean;
  totalIncome: number;
  totalExpenses: number;
  /** Operational spending excluding investments/savings bucket */
  lifestyleExpenses: number;
  investedAmount: number;
  netBalance: number;
  savingsRatePct: number;
  incomeCommittedPct: number;
  totalBudgetCap: number;
  budgetUsagePct: number | null;
  projectedEndBalance: number;
  isCurrentMonth: boolean;
  daysElapsed: number;
  daysInMonth: number;
  pendingExpenses: number;
  pendingIncome: number;
  pendingCount: number;
  score: number;
  scoreLabel: "Excelente" | "Saudável" | "Atenção" | "Crítico" | "Sem dados";
  scoreBreakdown: ScoreBreakdown;
  rule503020: Rule503020Item[];
  categoryBudgets: CategoryBudgetStatus[];
  topGrowingCategory: {
    categoryName: string;
    color: string;
    currentAmount: number;
    previousAmount: number;
    diffAmount: number;
    diffPct: number | null;
  } | null;
  insights: AdvisorInsight[];
}
