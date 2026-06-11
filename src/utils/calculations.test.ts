import { describe, it, expect } from 'vitest';
import { Transaction, TransactionType } from '../../types';
import { calculateStats, findDuplicates, findDuplicateCategories, applyFilters } from './calculations';

const makeTx = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: Math.random().toString(36).substr(2, 9),
  type: TransactionType.EXPENSE,
  category: 'Supermercado',
  amount: 100,
  date: '2026-01-15',
  description: 'Compras',
  ...overrides,
});

describe('calculateStats', () => {
  it('returns zeros for empty array', () => {
    const stats = calculateStats([]);
    expect(stats.totalIncome).toBe(0);
    expect(stats.totalExpenses).toBe(0);
    expect(stats.balance).toBe(0);
    expect(stats.expenseByCategory).toEqual([]);
    expect(stats.categoryBalances).toEqual([]);
  });

  it('calculates income, expenses and balance correctly', () => {
    const txs = [
      makeTx({ type: TransactionType.INCOME, amount: 1000, category: 'Salário' }),
      makeTx({ type: TransactionType.EXPENSE, amount: 300, category: 'Supermercado' }),
      makeTx({ type: TransactionType.EXPENSE, amount: 200, category: 'Lazer' }),
    ];
    const stats = calculateStats(txs);
    expect(stats.totalIncome).toBe(1000);
    expect(stats.totalExpenses).toBe(500);
    expect(stats.balance).toBe(500);
  });

  it('aggregates expenses by category', () => {
    const txs = [
      makeTx({ type: TransactionType.EXPENSE, amount: 100, category: 'A' }),
      makeTx({ type: TransactionType.EXPENSE, amount: 200, category: 'A' }),
      makeTx({ type: TransactionType.EXPENSE, amount: 50, category: 'B' }),
    ];
    const stats = calculateStats(txs);
    const catA = stats.expenseByCategory.find(c => c.name === 'A');
    const catB = stats.expenseByCategory.find(c => c.name === 'B');
    expect(catA?.value).toBe(300);
    expect(catB?.value).toBe(50);
  });

  it('calculates category balances with income offset', () => {
    const txs = [
      makeTx({ type: TransactionType.INCOME, amount: 500, category: 'Salário' }),
      makeTx({ type: TransactionType.EXPENSE, amount: 200, category: 'Salário' }),
    ];
    const stats = calculateStats(txs);
    const bal = stats.categoryBalances.find(c => c.name === 'Salário');
    expect(bal?.balance).toBe(300);
  });
});

describe('findDuplicates', () => {
  it('returns empty for unique transactions', () => {
    const txs = [
      makeTx({ id: '1', amount: 100, description: 'a' }),
      makeTx({ id: '2', amount: 200, description: 'b' }),
    ];
    expect(findDuplicates(txs)).toHaveLength(0);
  });

  it('finds exact duplicates', () => {
    const txs = [
      makeTx({ id: '1', amount: 100, date: '2026-01-01', category: 'A', description: 'x' }),
      makeTx({ id: '2', amount: 100, date: '2026-01-01', category: 'A', description: 'x' }),
      makeTx({ id: '3', amount: 200, date: '2026-01-01', category: 'A', description: 'x' }),
    ];
    const dupes = findDuplicates(txs);
    expect(dupes).toHaveLength(1);
    expect(dupes[0].id).toBe('2');
  });
});

describe('findDuplicateCategories', () => {
  it('returns empty for unique categories', () => {
    expect(findDuplicateCategories(['A', 'B', 'C'])).toHaveLength(0);
  });

  it('finds case-insensitive duplicates', () => {
    const result = findDuplicateCategories(['Salário', 'salário', 'Lazer']);
    expect(result.length).toBeGreaterThanOrEqual(1);
  });
});

describe('applyFilters', () => {
  const txs = [
    makeTx({ id: '1', type: TransactionType.INCOME, category: 'Salário', date: '2026-01-10' }),
    makeTx({ id: '2', type: TransactionType.EXPENSE, category: 'Lazer', date: '2026-02-15' }),
    makeTx({ id: '3', type: TransactionType.EXPENSE, category: 'Lazer', date: '2026-03-20' }),
  ];

  it('returns all when no filters active', () => {
    expect(applyFilters(txs, { category: 'all', startDate: '', endDate: '', type: 'all' })).toHaveLength(3);
  });

  it('filters by type', () => {
    const result = applyFilters(txs, { category: 'all', startDate: '', endDate: '', type: TransactionType.INCOME });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('filters by category', () => {
    const result = applyFilters(txs, { category: 'Lazer', startDate: '', endDate: '', type: 'all' });
    expect(result).toHaveLength(2);
  });

  it('filters by date range', () => {
    const result = applyFilters(txs, { category: 'all', startDate: '2026-02-01', endDate: '2026-03-01', type: 'all' });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('sorts by date descending', () => {
    const result = applyFilters(txs, { category: 'all', startDate: '', endDate: '', type: 'all' });
    expect(result[0].id).toBe('3');
    expect(result[2].id).toBe('1');
  });
});
