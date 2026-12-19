import {
  formatCurrency,
  getDaysInMonth,
  parseISODateParts,
  parseMonthKey,
} from "@/lib/utils";
import type {
  AdvisorInsight,
  AdvisorReport,
  BudgetGoal,
  Category,
  CategoryBudgetStatus,
  Rule503020Item,
  Transaction,
} from "@/types/finance";

interface ComputeAdvisorParams {
  monthKey: string;
  transactions: Transaction[];
  previousMonthTransactions: Transaction[];
  categories: Category[];
  budgetGoals: BudgetGoal[];
  referenceDateStr: string;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function computeAdvisorReport({
  monthKey,
  transactions,
  previousMonthTransactions,
  categories,
  budgetGoals,
  referenceDateStr,
}: ComputeAdvisorParams): AdvisorReport {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const goalMap = new Map(budgetGoals.map((g) => [g.categoryId, g]));

  let totalIncome = 0;
  let totalExpenses = 0;
  let essentialAmount = 0;
  let wantsAmount = 0;
  let investedAmount = 0;
  let pendingExpenses = 0;
  let pendingIncome = 0;
  let pendingCount = 0;
  let paidExpenses = 0;
  let paidIncome = 0;

  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.status === "pending") {
      pendingCount += 1;
      if (tx.type === "expense") pendingExpenses += tx.amount;
      else pendingIncome += tx.amount;
    } else {
      if (tx.type === "expense") paidExpenses += tx.amount;
      else paidIncome += tx.amount;
    }

    if (tx.type === "income") {
      totalIncome += tx.amount;
    } else {
      totalExpenses += tx.amount;
      spentByCategory.set(
        tx.categoryId,
        (spentByCategory.get(tx.categoryId) ?? 0) + tx.amount
      );

      const cat = categoryMap.get(tx.categoryId);
      const bucket = cat?.bucket ?? "wants";
      if (bucket === "essential") {
        essentialAmount += tx.amount;
      } else if (bucket === "savings") {
        investedAmount += tx.amount;
      } else {
        wantsAmount += tx.amount;
      }
    }
  }

  const lifestyleExpenses = essentialAmount + wantsAmount;
  const netBalance = totalIncome - totalExpenses;
  const freeSurplus = Math.max(0, netBalance);
  const totalSavings = investedAmount + freeSurplus;

  const savingsRatePct =
    totalIncome > 0 ? Math.round((totalSavings / totalIncome) * 1000) / 10 : 0;
  const incomeCommittedPct =
    totalIncome > 0 ? Math.round((lifestyleExpenses / totalIncome) * 1000) / 10 : 0;

  // Budget statuses per expense category
  const expenseCategories = categories.filter((c) => c.type === "expense");
  let totalBudgetCap = 0;
  let spentInBudgeted = 0;
  let boundedCount = 0;
  let exceededCount = 0;
  let warningCount = 0;

  const categoryBudgets: CategoryBudgetStatus[] = expenseCategories
    .map((category) => {
      const spent = spentByCategory.get(category.id) ?? 0;
      const goal = goalMap.get(category.id);
      const limit = goal ? goal.monthlyLimit : null;
      const pct =
        limit && limit > 0 ? Math.round((spent / limit) * 1000) / 10 : null;

      let status: CategoryBudgetStatus["status"] = "unbounded";
      if (limit && limit > 0) {
        totalBudgetCap += limit;
        spentInBudgeted += spent;
        boundedCount += 1;
        if (pct !== null && pct > 100) {
          status = "exceeded";
          exceededCount += 1;
        } else if (pct !== null && pct >= 80) {
          status = "warning";
          warningCount += 1;
        } else {
          status = "ok";
        }
      }

      return { category, spent, limit, pct, status };
    })
    .sort((a, b) => {
      const order = { exceeded: 0, warning: 1, ok: 2, unbounded: 3 };
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      return (b.pct ?? 0) - (a.pct ?? 0) || b.spent - a.spent;
    });

  const budgetUsagePct =
    totalBudgetCap > 0
      ? Math.round((spentInBudgeted / totalBudgetCap) * 1000) / 10
      : null;

  // 50/30/20 Breakdown
  const denominator = totalIncome > 0 ? totalIncome : Math.max(totalExpenses, 1);
  const essentialPct =
    totalIncome > 0 || totalExpenses > 0
      ? Math.round((essentialAmount / denominator) * 1000) / 10
      : 0;
  const wantsPct =
    totalIncome > 0 || totalExpenses > 0
      ? Math.round((wantsAmount / denominator) * 1000) / 10
      : 0;
  const savingsPct =
    totalIncome > 0 ? Math.round((totalSavings / denominator) * 1000) / 10 : 0;

  const rule503020: Rule503020Item[] = [
    {
      bucket: "essential",
      label: "Essenciais",
      subtitle: "Moradia, contas, mercado e saúde",
      idealPct: 50,
      actualPct: essentialPct,
      actualAmount: essentialAmount,
      idealAmount: totalIncome * 0.5,
      deltaPct: Math.round((essentialPct - 50) * 10) / 10,
      status:
        essentialPct <= 52 ? "good" : essentialPct <= 60 ? "warning" : "over",
    },
    {
      bucket: "wants",
      label: "Desejos",
      subtitle: "Lazer, compras e assinaturas",
      idealPct: 30,
      actualPct: wantsPct,
      actualAmount: wantsAmount,
      idealAmount: totalIncome * 0.3,
      deltaPct: Math.round((wantsPct - 30) * 10) / 10,
      status: wantsPct <= 30 ? "good" : wantsPct <= 36 ? "warning" : "over",
    },
    {
      bucket: "savings",
      label: "Investimentos & Poupança",
      subtitle: "Aportes realizados + saldo livre do mês",
      idealPct: 20,
      actualPct: savingsPct,
      actualAmount: totalSavings,
      idealAmount: totalIncome * 0.2,
      deltaPct: Math.round((savingsPct - 20) * 10) / 10,
      status: savingsPct >= 20 ? "good" : savingsPct >= 10 ? "warning" : "over",
      investedAmount,
      freeSurplus,
    },
  ];

  // Health Score (0-100)
  const hasData = transactions.length > 0;
  let savingsScore = 0;
  if (totalIncome > 0) {
    // 20%+ savings = full 40 pts; scales smoothly
    savingsScore = Math.round(clamp((savingsRatePct / 20) * 40, 0, 40));
  }

  let rule503020Score = 0;
  if (totalIncome > 0) {
    const essentialPenalty = Math.max(0, essentialPct - 50) * 0.65;
    const wantsPenalty = Math.max(0, wantsPct - 30) * 0.9;
    const savingsPenalty = Math.max(0, 20 - savingsPct) * 0.5;
    rule503020Score = Math.round(
      clamp(30 - essentialPenalty - wantsPenalty - savingsPenalty, 0, 30)
    );
  }

  let budgetControlScore = boundedCount > 0 ? 20 : hasData ? 12 : 0;
  if (boundedCount > 0) {
    budgetControlScore = Math.round(
      clamp(20 - exceededCount * 7 - warningCount * 2.5, 0, 20)
    );
  }

  // Punctuality: rewards low overdue pending expenses (date < referenceDateStr)
  const overdueCount = transactions.filter(
    (t) => t.type === "expense" && t.status === "pending" && t.date < referenceDateStr
  ).length;
  const punctualityScore = hasData ? Math.round(clamp(10 - overdueCount * 4, 2, 10)) : 0;

  const score = hasData
    ? clamp(
        savingsScore + rule503020Score + budgetControlScore + punctualityScore,
        0,
        100
      )
    : 0;

  const scoreLabel: AdvisorReport["scoreLabel"] = !hasData
    ? "Sem dados"
    : score >= 80
      ? "Excelente"
      : score >= 60
        ? "Saudável"
        : score >= 40
          ? "Atenção"
          : "Crítico";

  // Month-over-month top growing category
  const prevSpentByCategory = new Map<string, number>();
  for (const tx of previousMonthTransactions) {
    if (tx.type !== "expense") continue;
    const cat = categoryMap.get(tx.categoryId);
    if (cat?.bucket === "savings") continue;
    prevSpentByCategory.set(
      tx.categoryId,
      (prevSpentByCategory.get(tx.categoryId) ?? 0) + tx.amount
    );
  }

  let topGrowingCategory: AdvisorReport["topGrowingCategory"] = null;
  for (const [catId, currentAmount] of spentByCategory.entries()) {
    const cat = categoryMap.get(catId);
    if (!cat || cat.bucket === "savings") continue;
    const previousAmount = prevSpentByCategory.get(catId) ?? 0;
    const diffAmount = currentAmount - previousAmount;
    if (diffAmount <= 0) continue;

    if (!topGrowingCategory || diffAmount > topGrowingCategory.diffAmount) {
      topGrowingCategory = {
        categoryName: cat.name,
        color: cat.color,
        currentAmount,
        previousAmount,
        diffAmount,
        diffPct:
          previousAmount > 0
            ? Math.round((diffAmount / previousAmount) * 1000) / 10
            : null,
      };
    }
  }

  // Projection to end of month
  const { year, month } = parseMonthKey(monthKey);
  const daysInMonth = getDaysInMonth(year, month);
  const refMonthKey = referenceDateStr.slice(0, 7);
  const isCurrentMonth = monthKey === refMonthKey;
  const refParts = parseISODateParts(referenceDateStr);
  const daysElapsed = isCurrentMonth
    ? clamp(refParts.day, 1, daysInMonth)
    : monthKey < refMonthKey
      ? daysInMonth
      : 0;

  // Estimate variable daily burn from wants + Alimentação/Transporte paid so far
  let variablePaidSoFar = 0;
  for (const tx of transactions) {
    if (tx.type !== "expense" || tx.status !== "paid") continue;
    const cat = categoryMap.get(tx.categoryId);
    if (
      cat?.bucket === "wants" ||
      cat?.name === "Alimentação" ||
      cat?.name === "Transporte"
    ) {
      variablePaidSoFar += tx.amount;
    }
  }

  let projectedEndBalance = netBalance;
  if (isCurrentMonth) {
    const remainingDays = Math.max(0, daysInMonth - daysElapsed);
    // Conservative dampened daily burn (prevents wild spike projections from fixed costs)
    const dailyVariableAvg =
      daysElapsed > 0 ? variablePaidSoFar / daysElapsed : 0;
    const projectedExtraVariable = dailyVariableAvg * remainingDays * 0.45;
    projectedEndBalance =
      paidIncome +
      pendingIncome -
      (paidExpenses + pendingExpenses + projectedExtraVariable);
  }

  // Actionable Insights
  const insights: AdvisorInsight[] = [];

  if (totalIncome > 0) {
    const committedTone =
      incomeCommittedPct <= 75
        ? "positive"
        : incomeCommittedPct <= 90
          ? "warning"
          : "critical";
    const pctLabel = `${incomeCommittedPct.toFixed(1).replace(".", ",")}%`;
    insights.push({
      id: "insight_committed",
      title: "Renda comprometida no mês",
      description:
        incomeCommittedPct <= 75
          ? `Seus gastos (excluindo aportes) consomem ${pctLabel} da sua renda, mantendo folga saudável para poupar.`
          : incomeCommittedPct <= 90
            ? `Atenção: ${pctLabel} da sua renda está comprometida. Tente reduzir desejos variáveis nesta reta final.`
            : `Alerta: ${pctLabel} da renda já foi gasta. Pause compras não essenciais até o fechamento.`,
      metric: pctLabel,
      tone: committedTone,
      icon: "percent",
    });
  }

  if (topGrowingCategory && topGrowingCategory.previousAmount > 0) {
    const pctText =
      topGrowingCategory.diffPct !== null
        ? `+${topGrowingCategory.diffPct.toFixed(0)}%`
        : `+${formatCurrency(topGrowingCategory.diffAmount)}`;
    insights.push({
      id: "insight_growth",
      title: `${topGrowingCategory.categoryName} liderou a alta`,
      description: `Subiu ${formatCurrency(topGrowingCategory.diffAmount)} em relação ao mês anterior (${formatCurrency(topGrowingCategory.previousAmount)} → ${formatCurrency(topGrowingCategory.currentAmount)}).`,
      metric: pctText,
      tone: (topGrowingCategory.diffPct ?? 0) >= 30 ? "warning" : "info",
      icon: "trend-up",
    });
  }

  if (exceededCount > 0) {
    const first = categoryBudgets.find((b) => b.status === "exceeded");
    if (first && first.limit !== null && first.pct !== null) {
      const over = first.spent - first.limit;
      insights.push({
        id: "insight_exceeded",
        title: `Teto ultrapassado em ${first.category.name}`,
        description: `Você passou ${formatCurrency(over)} acima do limite mensal de ${formatCurrency(first.limit)}.${exceededCount > 1 ? ` Mais ${exceededCount - 1} categoria(s) também excederam o teto.` : ""}`,
        metric: `${first.pct.toFixed(0)}%`,
        tone: "critical",
        icon: "alert",
      });
    }
  } else if (warningCount > 0) {
    const names = categoryBudgets
      .filter((b) => b.status === "warning")
      .slice(0, 2)
      .map((b) => b.category.name)
      .join(" e ");
    insights.push({
      id: "insight_warning",
      title: "Categorias próximas do limite",
      description: `${names} já atingiram 80% ou mais do teto mensal definido. Fique de olho nos próximos lançamentos.`,
      metric: `${warningCount} alerta${warningCount > 1 ? "s" : ""}`,
      tone: "warning",
      icon: "alert",
    });
  }

  if (hasData) {
    insights.push({
      id: "insight_forecast",
      title: isCurrentMonth
        ? "Projeção para o fim do mês"
        : "Resultado consolidado do mês",
      description: isCurrentMonth
        ? `Considerando pendências e ritmo de gastos variáveis nos próximos ${daysInMonth - daysElapsed} dia(s), seu saldo estimado é de ${formatCurrency(projectedEndBalance)}.`
        : `Fechamento de receitas menos despesas registradas neste período (inclui aportes em investimentos).`,
      metric: formatCurrency(projectedEndBalance),
      tone: projectedEndBalance >= 0 ? "positive" : "critical",
      icon: "forecast",
    });
  }

  if (pendingCount > 0) {
    insights.push({
      id: "insight_pending",
      title: `${pendingCount} lançamento(s) pendente(s)`,
      description: `A pagar: ${formatCurrency(pendingExpenses)} · A receber: ${formatCurrency(pendingIncome)}. Atualize o status no Extrato quando liquidar.`,
      tone: "info",
      icon: "clock",
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "insight_empty",
      title: "Comece registrando seus movimentos",
      description:
        "Toque no botão + abaixo para lançar receitas e despesas e desbloquear diagnósticos automáticos 50/30/20.",
      tone: "info",
      icon: "sparkles",
    });
  }

  return {
    monthKey,
    hasData,
    totalIncome,
    totalExpenses,
    lifestyleExpenses,
    investedAmount,
    netBalance,
    savingsRatePct,
    incomeCommittedPct,
    totalBudgetCap,
    budgetUsagePct,
    projectedEndBalance,
    isCurrentMonth,
    daysElapsed,
    daysInMonth,
    pendingExpenses,
    pendingIncome,
    pendingCount,
    score,
    scoreLabel,
    scoreBreakdown: {
      savingsScore,
      rule503020Score,
      budgetControlScore,
      punctualityScore,
    },
    rule503020,
    categoryBudgets,
    topGrowingCategory,
    insights,
  };
}
