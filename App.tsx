import React, { useState } from 'react';
import { Transaction } from './types';
import { useFinanceData } from './src/hooks/useFinanceData';
import { Header } from './src/components/Header';
import { DashboardCards } from './src/components/DashboardCards';
import { TransactionList } from './src/components/TransactionList';
import { AddEditModal } from './src/components/AddEditModal';
import { FilterModal } from './src/components/FilterModal';
import { DataQualityModal } from './src/components/DataQualityModal';
import { AIInsightsPanel } from './src/components/AIInsightsPanel';
import { PieChartSection } from './src/components/PieChartSection';
import { CategoryBalances } from './src/components/CategoryBalances';
import { CategoryManagementModal } from './src/components/CategoryManagementModal';
import { ImportModal } from './src/components/ImportModal';

const App: React.FC = () => {
  const data = useFinanceData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isDataQualityModalOpen, setIsDataQualityModalOpen] = useState(false);

  if (!data.isLoaded) return null;

  const filtersActive = data.filters.category !== 'all' || !!data.filters.startDate || !!data.filters.endDate || data.filters.type !== 'all';

  const handleMergeDuplicateCategory = (category: string) => {
    const normalized = category.toLowerCase().trim();
    const sameFamily = data.categories.filter(c => c.toLowerCase().trim() === normalized);
    if (sameFamily.length > 1) {
      const [target, ...rest] = sameFamily;
      rest.forEach(src => data.mergeCategories(src, target));
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans">
      <Header saveStatus={data.saveStatus} onSave={data.handleManualSave} onExport={data.exportData} onOpenCategories={() => setIsCategoryModalOpen(true)} onOpenAdd={() => { setEditingTransaction(null); setIsModalOpen(true); }} />

      <main className="px-4 md:px-12 pb-20 max-w-[1500px] mx-auto">
        <DashboardCards balance={data.stats.balance} totalIncome={data.stats.totalIncome} totalExpenses={data.stats.totalExpenses} formatCurrency={data.formatCurrency} />

        <div className="grid grid-cols-12 gap-6 md:gap-10">
          <div className="col-span-12 lg:col-span-8 space-y-8 md:space-y-12">
            <PieChartSection expenseByCategory={data.stats.expenseByCategory} />
            <CategoryBalances categoryBalances={data.stats.categoryBalances} />
            <TransactionList transactions={data.sortedTransactions} onEdit={(t) => { setEditingTransaction(t); setIsModalOpen(true); }} onDelete={data.deleteTransaction} onOpenDataQuality={() => setIsDataQualityModalOpen(true)} onOpenFilter={() => setIsFilterModalOpen(true)} onOpenImport={() => setIsImportModalOpen(true)} onClearAll={() => { if (window.confirm('Limpar todas as transações? Esta ação não pode ser desfeita.')) data.clearAllTransactions(); }} filtersActive={filtersActive} />
          </div>
          <div className="col-span-12 lg:col-span-4">
            <AIInsightsPanel insights={data.insights} loadingInsights={data.loadingInsights} onGenerate={data.generateInsights} />
          </div>
        </div>
      </main>

      <AddEditModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingTransaction={editingTransaction} categories={data.categories} onSave={data.addOrUpdateTransaction} />
      <FilterModal isOpen={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} filters={data.filters} setFilters={data.setFilters} categories={data.categories} />
      <DataQualityModal isOpen={isDataQualityModalOpen} onClose={() => setIsDataQualityModalOpen(false)} duplicateTransactions={data.duplicateTransactions} duplicateCategories={data.duplicateCategories} onRemoveAllDuplicates={data.removeAllDuplicates} onRemoveSingleDuplicate={data.removeSingleDuplicate} onMergeCategories={handleMergeDuplicateCategory} formatCurrency={data.formatCurrency} />
      <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} onImport={data.importTransactions} />
      <CategoryManagementModal isOpen={isCategoryModalOpen} onClose={() => setIsCategoryModalOpen(false)} categories={data.categories} transactions={data.transactions} onAddCategory={data.addCategory} onRenameCategory={data.renameCategory} onRemoveCategory={data.removeCategory} onMergeCategories={data.mergeCategories} />

      {data.pendingDeletion && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] bg-[#1e293b] border border-slate-700 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-slide-up">
          <span className="text-sm font-bold text-white">Transação removida.</span>
          <button onClick={data.undoDelete} className="text-sm font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest">Desfazer</button>
          <button onClick={data.dismissPendingDeletion} className="text-slate-500 hover:text-white ml-2">&times;</button>
        </div>
      )}
    </div>
  );
};

export default App;
