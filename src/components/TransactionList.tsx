import React from 'react';
import { Transaction, TransactionType } from '../../types';
import {
  ArrowTrendingUpIcon, ArrowTrendingDownIcon, PencilIcon, TrashIcon,
  FunnelIcon, ShieldCheckIcon, ArrowDownTrayIcon, XCircleIcon,
} from '@heroicons/react/24/outline';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  onOpenDataQuality: () => void;
  onOpenFilter: () => void;
  onOpenImport: () => void;
  onClearAll: () => void;
  filtersActive: boolean;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions, onEdit, onDelete, onOpenDataQuality, onOpenFilter, onOpenImport, onClearAll, filtersActive,
}) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between px-4">
      <h3 className="text-[10px] md:text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Histórico Completo</h3>
      <div className="flex items-center gap-4">
        <button onClick={onOpenDataQuality} className="text-[10px] md:text-xs font-black text-slate-500 hover:text-white flex items-center gap-2 uppercase tracking-widest transition-colors">
          <ShieldCheckIcon className="w-4 h-4" /> Qualidade
        </button>
        <button onClick={onOpenFilter} className={`text-[10px] md:text-xs font-black flex items-center gap-2 uppercase tracking-widest transition-colors ${filtersActive ? 'text-indigo-400' : 'text-slate-500 hover:text-white'}`}>
          <FunnelIcon className="w-4 h-4" /> Filtrar
        </button>
        <button onClick={onOpenImport} className="text-[10px] md:text-xs font-black text-indigo-400 hover:text-white flex items-center gap-2 uppercase tracking-widest">
          <ArrowDownTrayIcon className="w-4 h-4" /> Importar
        </button>
        <button onClick={onClearAll} className="text-[10px] md:text-xs font-black text-rose-500 hover:text-white flex items-center gap-2 uppercase tracking-widest transition-colors">
          <XCircleIcon className="w-4 h-4" /> Limpar
        </button>
      </div>
    </div>
    <div className="grid gap-4 md:gap-5">
      {transactions.length === 0 ? (
        <div className="bg-[#1e293b] p-10 rounded-[2rem] border border-dashed border-slate-800 text-center text-slate-500 font-bold uppercase tracking-widest text-xs">
          Nenhuma transação registada.
        </div>
      ) : (
        transactions.map((t) => (
          <div key={t.id} className="group bg-[#1e293b] p-5 md:p-7 rounded-[1.5rem] md:rounded-[2rem] border border-slate-800/40 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:border-slate-600 transition-all shadow-sm">
            <div className="flex items-center gap-4 md:gap-6">
              <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0 ${t.type === TransactionType.INCOME ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                {t.type === TransactionType.INCOME ? <ArrowTrendingUpIcon className="w-6 h-6 md:w-8 md:h-8"/> : <ArrowTrendingDownIcon className="w-6 h-6 md:w-8 md:h-8"/>}
              </div>
              <div>
                <p className="text-base md:text-lg font-black text-white uppercase truncate max-w-[150px] md:max-w-none">{t.category}</p>
                <p className="text-[10px] md:text-xs font-bold text-slate-500 truncate">{t.description || 'S/ desc'} &bull; {t.date}</p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6 md:gap-10">
              <p className={`text-lg md:text-xl font-black ${t.type === TransactionType.INCOME ? 'text-emerald-400' : 'text-rose-400'}`}>
                {t.type === TransactionType.INCOME ? '+' : '-'} {t.amount.toFixed(2)}&euro;
              </p>
              <div className="flex gap-2">
                <button onClick={() => onEdit(t)} className="p-2 text-slate-500 hover:text-indigo-400 transition-colors"><PencilIcon className="w-4 h-4"/></button>
                <button onClick={() => onDelete(t.id)} className="p-2 text-slate-600 hover:text-rose-500 transition-colors"><TrashIcon className="w-4 h-4"/></button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);
