import { Transaction, TransactionType, FinancialStats, CategorySummary } from '../../types';

export const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#2dd4bf', '#fb7185', '#a855f7'];

export const formatCurrency = (v: number): string =>
  v.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });

export const calculateStats = (transactions: Transaction[]): FinancialStats => {
  const totalIncome = transactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((s, t) => s + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((s, t) => s + t.amount, 0);

  const expenseMap: Record<string, number> = {};
  transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .forEach(t => {
      expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount;
    });

  const expenseByCategory: CategorySummary[] = Object.entries(expenseMap)
    .map(([name, value]) => ({ name, value, color: '' }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)
    .map((item, index) => ({ ...item, color: COLORS[index % COLORS.length] }));

  const categoryBalancesMap: Record<string, number> = {};
  transactions.forEach(t => {
    const amount = t.type === TransactionType.INCOME ? t.amount : -t.amount;
    categoryBalancesMap[t.category] = (categoryBalancesMap[t.category] || 0) + amount;
  });

  const categoryBalances = Object.entries(categoryBalancesMap)
    .map(([name, balance]) => ({ name, balance }))
    .sort((a, b) => b.balance - a.balance);

  return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses, expenseByCategory, categoryBalances };
};

export const findDuplicates = (transactions: Transaction[]): Transaction[] => {
  const seen = new Map<string, string[]>();
  const duplicates: Transaction[] = [];

  transactions.forEach(t => {
    const key = `${t.date}-${t.amount}-${t.category}-${t.description}`;
    if (seen.has(key)) {
      duplicates.push(t);
      seen.get(key)?.push(t.id);
    } else {
      seen.set(key, [t.id]);
    }
  });

  return duplicates;
};

export const findDuplicateCategories = (categories: string[]): string[] => {
  const counts = new Map<string, number>();
  categories.forEach(c => {
    const normalized = c.toLowerCase().trim();
    counts.set(normalized, (counts.get(normalized) || 0) + 1);
  });
  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([name]) => categories.find(c => c.toLowerCase().trim() === name) || name);
};

export const applyFilters = (
  transactions: Transaction[],
  filters: { category: string; startDate: string; endDate: string; type: TransactionType | 'all' }
): Transaction[] => {
  let filtered = [...transactions];

  if (filters.category !== 'all') {
    filtered = filtered.filter(t => t.category === filters.category);
  }
  if (filters.type !== 'all') {
    filtered = filtered.filter(t => t.type === filters.type);
  }
  if (filters.startDate) {
    filtered = filtered.filter(t => t.date >= filters.startDate);
  }
  if (filters.endDate) {
    filtered = filtered.filter(t => t.date <= filters.endDate);
  }

  return filtered.sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return dateB - dateA;
  });
};
