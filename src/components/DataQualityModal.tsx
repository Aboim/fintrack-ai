import React from 'react';
import { Transaction } from '../../types';
import { TrashIcon } from '@heroicons/react/24/outline';

interface DataQualityModalProps {
  isOpen: boolean;
  onClose: () => void;
  duplicateTransactions: Transaction[];
  duplicateCategories: string[];
  onRemoveAllDuplicates: () => void;
  onRemoveSingleDuplicate: (id: string) => void;
  onMergeCategories: (category: string) => void;
  formatCurrency: (v: number) => string;
}

export const DataQualityModal: React.FC<DataQualityModalProps> = ({
  isOpen, onClose, duplicateTransactions, duplicateCategories,
  onRemoveAllDuplicates, onRemoveSingleDuplicate, onMergeCategories, formatCurrency,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative bg-[#1e293b] w-full max-w-2xl rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-12 shadow-2xl border border-slate-700 overflow-y-auto max-h-[90vh]">
        <h3 className="text-2xl md:text-3xl font-black text-white uppercase mb-8 md:mb-10">Qualidade de Dados</h3>

        <div className="space-y-10">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Movimentos Duplicados ({duplicateTransactions.length})</h4>
              {duplicateTransactions.length > 0 && (
                <button onClick={onRemoveAllDuplicates} className="text-[10px] font-black text-rose-400 uppercase tracking-widest hover:text-rose-300">
                  Remover Todos
                </button>
              )}
            </div>
            {duplicateTransactions.length === 0 ? (
              <p className="text-sm text-slate-400 italic">Nenhum movimento duplicado encontrado.</p>
            ) : (
              <div className="grid gap-3">
                {duplicateTransactions.slice(0, 5).map(t => (
                  <div key={t.id} className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-white">{t.description || 'Sem descrição'}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-black">{t.date} &bull; {t.category} &bull; {formatCurrency(t.amount)}</p>
                    </div>
                    <button onClick={() => onRemoveSingleDuplicate(t.id)} className="text-rose-400 hover:text-rose-300">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {duplicateTransactions.length > 5 && <p className="text-[10px] text-slate-500 text-center uppercase font-black">E mais {duplicateTransactions.length - 5} duplicados...</p>}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Categorias Duplicadas ({duplicateCategories.length})</h4>
            {duplicateCategories.length === 0 ? (
              <p className="text-sm text-slate-400 italic">Nenhuma categoria duplicada encontrada.</p>
            ) : (
              <div className="grid gap-3">
                {duplicateCategories.map(c => (
                  <div key={c} className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700 flex items-center justify-between">
                    <p className="text-sm font-bold text-white">{c}</p>
                    <button onClick={() => onMergeCategories(c)} className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300">
                      Fundir
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <button onClick={onClose} className="w-full bg-indigo-600 py-4 md:py-6 rounded-2xl md:rounded-3xl text-white font-black uppercase tracking-widest shadow-2xl hover:bg-indigo-500 transition-all mt-10">Fechar</button>
      </div>
    </div>
  );
};
