import React, { useState } from 'react';
import { Transaction } from '../../types';
import { XMarkIcon, PencilIcon, TrashIcon, ArrowsRightLeftIcon } from '@heroicons/react/24/outline';

interface CategoryManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  transactions: Transaction[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onRemoveCategory: (name: string) => void;
  onMergeCategories: (source: string, target: string) => void;
}

export const CategoryManagementModal: React.FC<CategoryManagementModalProps> = ({
  isOpen, onClose, categories, transactions,
  onAddCategory, onRenameCategory, onRemoveCategory, onMergeCategories,
}) => {
  const [newCategory, setNewCategory] = useState('');
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [merging, setMerging] = useState<string | null>(null);
  const [mergeTarget, setMergeTarget] = useState('');

  if (!isOpen) return null;

  const countForCategory = (cat: string) =>
    transactions.filter(t => t.category === cat).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCategory(newCategory);
    setNewCategory('');
  };

  const handleRenameConfirm = (oldName: string) => {
    if (renameValue.trim() && renameValue.trim() !== oldName) {
      onRenameCategory(oldName, renameValue.trim());
    }
    setRenaming(null);
    setRenameValue('');
  };

  const handleMergeConfirm = (source: string) => {
    if (mergeTarget && mergeTarget !== source) {
      onMergeCategories(source, mergeTarget);
    }
    setMerging(null);
    setMergeTarget('');
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative bg-[#1e293b] w-full max-w-xl rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-12 shadow-2xl border border-slate-700 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between mb-8 md:mb-10">
          <h3 className="text-2xl md:text-3xl font-black text-white uppercase">Categorias</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleAdd} className="flex gap-3 mb-8">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Nova categoria..."
            className="flex-1 bg-slate-800/40 rounded-2xl p-4 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" className="bg-indigo-600 px-6 py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all">
            Adicionar
          </button>
        </form>

        <div className="space-y-3">
          {categories.map(cat => (
            <div key={cat} className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50 flex items-center gap-3">
              {renaming === cat ? (
                <div className="flex-1 flex gap-2">
                  <input
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleRenameConfirm(cat); if (e.key === 'Escape') setRenaming(null); }}
                    className="flex-1 bg-slate-800 rounded-xl p-2 text-white border border-slate-600 outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    autoFocus
                  />
                  <button onClick={() => handleRenameConfirm(cat)} className="text-[10px] font-black text-emerald-400 uppercase px-2">OK</button>
                  <button onClick={() => setRenaming(null)} className="text-[10px] font-black text-rose-400 uppercase px-2">Cancel</button>
                </div>
              ) : merging === cat ? (
                <div className="flex-1 flex gap-2 items-center">
                  <span className="text-sm font-bold text-white uppercase whitespace-nowrap">{cat}</span>
                  <ArrowsRightLeftIcon className="w-4 h-4 text-indigo-400" />
                  <select
                    value={mergeTarget}
                    onChange={(e) => setMergeTarget(e.target.value)}
                    className="flex-1 bg-slate-800 rounded-xl p-2 text-white border border-slate-600 outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  >
                    <option value="">Selecionar destino...</option>
                    {categories.filter(c => c !== cat).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <button onClick={() => handleMergeConfirm(cat)} disabled={!mergeTarget} className="text-[10px] font-black text-emerald-400 uppercase px-2 disabled:opacity-30">Fundir</button>
                  <button onClick={() => setMerging(null)} className="text-[10px] font-black text-rose-400 uppercase px-2">Cancel</button>
                </div>
              ) : (
                <>
                  <span className="flex-1 text-sm font-bold text-white uppercase truncate">{cat}</span>
                  <span className="text-[10px] text-slate-500 font-black bg-slate-800 px-2 py-1 rounded-lg">{countForCategory(cat)}</span>
                  <button
                    onClick={() => { setRenaming(cat); setRenameValue(cat); }}
                    className="p-1.5 text-slate-500 hover:text-indigo-400 transition-colors"
                    title="Renomear"
                  >
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setMerging(cat); setMergeTarget(''); }}
                    className="p-1.5 text-slate-500 hover:text-amber-400 transition-colors"
                    title="Fundir"
                  >
                    <ArrowsRightLeftIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { if (confirm(`Eliminar categoria "${cat}"? As transações serão movidas para "Outros".`)) onRemoveCategory(cat); }}
                    className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Eliminar"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
