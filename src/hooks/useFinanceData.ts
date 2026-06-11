import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Transaction, TransactionType } from '../../types';
import { calculateStats, findDuplicates, findDuplicateCategories, applyFilters, formatCurrency } from '../utils/calculations';
import { getFinancialInsights } from '../../services/geminiService';

const electronAPI = (window as any).electronAPI;

export interface Filters {
  category: string;
  startDate: string;
  endDate: string;
  type: TransactionType | 'all';
}

const DEFAULT_CATEGORIES = ['Salário', 'Supermercado', 'Renda', 'Lazer', 'Transporte', 'Serviços', 'Saúde', 'Outros'];
const DEFAULT_FILTERS: Filters = { category: 'all', startDate: '', endDate: '', type: 'all' };

export function useFinanceData() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [insights, setInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [pendingDeletion, setPendingDeletion] = useState<{ transaction: Transaction; index: number } | null>(null);
  const deletionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const init = async () => {
      const savedCats = localStorage.getItem('fintrack_categories');
      if (savedCats) setCategories(JSON.parse(savedCats));

      if (electronAPI) {
        try {
          const incomes = await electronAPI.readJson('incomes.json');
          const expenses = await electronAPI.readJson('expenses.json');
          const mappedIncomes = (Array.isArray(incomes) ? incomes : []).map((t: any) => ({ ...t, type: TransactionType.INCOME, id: t.id || Math.random().toString(36).substr(2, 9) }));
          const mappedExpenses = (Array.isArray(expenses) ? expenses : []).map((t: any) => ({ ...t, type: TransactionType.EXPENSE, id: t.id || Math.random().toString(36).substr(2, 9) }));
          setTransactions([...mappedIncomes, ...mappedExpenses]);
        } catch (e) { console.error('Erro ao carregar ficheiros:', e); }
      } else {
        const local = localStorage.getItem('fintrack_transactions');
        if (local) setTransactions(JSON.parse(local));
      }
      setIsLoaded(true);
    };
    init();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
    localStorage.setItem('fintrack_categories', JSON.stringify(categories));

    if (electronAPI) {
      const incomes = transactions.filter(t => t.type === TransactionType.INCOME);
      const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
      electronAPI.writeJson('incomes.json', incomes).catch(console.error);
      electronAPI.writeJson('expenses.json', expenses).catch(console.error);
    }
  }, [transactions, isLoaded, categories]);

  const stats = useMemo(() => calculateStats(transactions), [transactions]);

  const duplicateTransactions = useMemo(() => findDuplicates(transactions), [transactions]);

  const duplicateCategories = useMemo(() => findDuplicateCategories(categories), [categories]);

  const sortedTransactions = useMemo(() => applyFilters(transactions, filters), [transactions, filters]);

  const handleManualSave = useCallback(async () => {
    if (!electronAPI) {
      alert('A gravação em ficheiro só está disponível na versão desktop.');
      return;
    }
    setSaveStatus('saving');
    const incomes = transactions.filter(t => t.type === TransactionType.INCOME);
    const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
    try {
      await electronAPI.writeJson('incomes.json', incomes);
      await electronAPI.writeJson('expenses.json', expenses);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Erro ao gravar:', error);
      setSaveStatus('idle');
      alert('Erro ao gravar os dados nos ficheiros.');
    }
  }, [transactions]);

  const exportData = useCallback(() => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `fintrack_backup_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [transactions]);

  const addOrUpdateTransaction = useCallback((t: Transaction, isEdit: boolean) => {
    setTransactions(p => isEdit ? p.map(x => x.id === t.id ? t : x) : [t, ...p]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => {
      const idx = prev.findIndex(t => t.id === id);
      if (idx === -1) return prev;
      const deleted = prev[idx];
      setPendingDeletion({ transaction: deleted, index: idx });
      if (deletionTimeoutRef.current) clearTimeout(deletionTimeoutRef.current);
      deletionTimeoutRef.current = setTimeout(() => setPendingDeletion(null), 5000);
      return prev.filter(t => t.id !== id);
    });
  }, []);

  const dismissPendingDeletion = useCallback(() => {
    if (deletionTimeoutRef.current) {
      clearTimeout(deletionTimeoutRef.current);
      deletionTimeoutRef.current = null;
    }
    setPendingDeletion(null);
  }, []);

  const undoDelete = useCallback(() => {
    if (!pendingDeletion) return;
    if (deletionTimeoutRef.current) {
      clearTimeout(deletionTimeoutRef.current);
      deletionTimeoutRef.current = null;
    }
    setTransactions(prev => {
      const newArr = [...prev];
      newArr.splice(pendingDeletion.index, 0, pendingDeletion.transaction);
      return newArr;
    });
    setPendingDeletion(null);
  }, [pendingDeletion]);

  const removeAllDuplicates = useCallback(() => {
    setTransactions(p => p.filter(t => !duplicateTransactions.find(d => d.id === t.id)));
  }, [duplicateTransactions]);

  const removeSingleDuplicate = useCallback((id: string) => {
    setTransactions(p => p.filter(x => x.id !== id));
  }, []);

  const generateInsights = useCallback(async () => {
    setLoadingInsights(true);
    const res = await getFinancialInsights(transactions);
    setInsights(res);
    setLoadingInsights(false);
  }, [transactions]);

  const addCategory = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed || categories.includes(trimmed)) return;
    setCategories(p => [...p, trimmed]);
  }, [categories]);

  const renameCategory = useCallback((oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName || categories.includes(trimmed)) return;
    setCategories(p => p.map(c => c === oldName ? trimmed : c));
    setTransactions(p => p.map(t => t.category === oldName ? { ...t, category: trimmed } : t));
  }, [categories]);

  const removeCategory = useCallback((name: string) => {
    setCategories(p => {
      const filtered = p.filter(c => c !== name);
      if (filtered.length === 0) return ['Outros'];
      return filtered;
    });
    setTransactions(p => p.map(t => t.category === name ? { ...t, category: 'Outros' } : t));
  }, []);

  const mergeCategories = useCallback((source: string, target: string) => {
    if (source === target) return;
    setCategories(p => p.filter(c => c !== source));
    setTransactions(p => p.map(t => t.category === source ? { ...t, category: target } : t));
  }, []);

  const importTransactions = useCallback((newTransactions: Transaction[]) => {
    if (newTransactions.length > 0) {
      setTransactions(newTransactions);
      const importedCategories = [...new Set(newTransactions.map(t => t.category))];
      setCategories(prev => {
        const merged = new Set([...prev, ...importedCategories]);
        return [...merged];
      });
    }
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
  }, []);

  return {
    transactions,
    categories,
    isLoaded,
    stats,
    insights,
    loadingInsights,
    saveStatus,
    filters,
    setFilters,
    duplicateTransactions,
    duplicateCategories,
    sortedTransactions,
    pendingDeletion,
    handleManualSave,
    exportData,
    addOrUpdateTransaction,
    deleteTransaction,
    undoDelete,
    dismissPendingDeletion,
    removeAllDuplicates,
    removeSingleDuplicate,
    mergeCategories,
    generateInsights,
    addCategory,
    renameCategory,
    removeCategory,
    importTransactions,
    clearAllTransactions,
    formatCurrency,
  };
}
