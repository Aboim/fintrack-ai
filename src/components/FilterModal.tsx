import React from 'react';
import { TransactionType } from '../../types';
import type { Filters } from '../hooks/useFinanceData';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  categories: string[];
}

export const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose, filters, setFilters, categories }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative bg-[#1e293b] w-full max-w-xl rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-12 shadow-2xl border border-slate-700 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between mb-8 md:mb-10">
          <h3 className="text-2xl md:text-3xl font-black text-white uppercase">Filtrar Movimentos</h3>
          <button onClick={() => {
            setFilters({ category: 'all', startDate: '', endDate: '', type: 'all' });
            onClose();
          }} className="text-[10px] font-black text-rose-400 uppercase tracking-widest hover:text-rose-300 transition-colors">Limpar Filtros</button>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tipo</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters(f => ({ ...f, type: e.target.value as any }))}
                className="w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">Todos os Tipos</option>
                <option value={TransactionType.INCOME}>Entradas</option>
                <option value={TransactionType.EXPENSE}>Saídas</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Categoria</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(f => ({ ...f, category: e.target.value }))}
                className="w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">Todas as Categorias</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Data Inicial</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters(f => ({ ...f, startDate: e.target.value }))}
                className="w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Data Final</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters(f => ({ ...f, endDate: e.target.value }))}
                className="w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <button onClick={onClose} className="w-full bg-indigo-600 py-4 md:py-6 rounded-2xl md:rounded-3xl text-white font-black uppercase tracking-widest shadow-2xl hover:bg-indigo-500 transition-all mt-4">Aplicar Filtros</button>
        </div>
      </div>
    </div>
  );
};
