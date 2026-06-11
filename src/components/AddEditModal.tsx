import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../../types';

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction: Transaction | null;
  categories: string[];
  onSave: (transaction: Transaction, isEdit: boolean) => void;
}

interface FormErrors {
  amount?: string;
  date?: string;
}

export const AddEditModal: React.FC<AddEditModalProps> = ({ isOpen, onClose, editingTransaction, categories, onSave }) => {
  const isEdit = !!editingTransaction;

  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (isOpen) {
      setType(editingTransaction?.type || TransactionType.EXPENSE);
      setAmount(editingTransaction?.amount?.toString() || '');
      setDate(editingTransaction?.date || new Date().toISOString().split('T')[0]);
      setCategory(editingTransaction?.category || categories[0] || '');
      setDescription(editingTransaction?.description || '');
      setErrors({});
    }
  }, [isOpen, editingTransaction, categories]);

  const validate = (): boolean => {
    const e: FormErrors = {};
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      e.amount = 'Valor deve ser positivo.';
    }
    if (date) {
      const today = new Date().toISOString().split('T')[0];
      if (date > today) {
        e.date = 'Data não pode ser futura.';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: editingTransaction?.id || Math.random().toString(36).substr(2, 9),
      type,
      amount: parseFloat(amount),
      category,
      date,
      description,
    }, isEdit);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative bg-[#1e293b] w-full max-w-xl rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-12 shadow-2xl border border-slate-700 overflow-y-auto max-h-[90vh]">
        <h3 className="text-2xl md:text-3xl font-black text-white uppercase mb-8 md:mb-10">{isEdit ? 'Editar' : 'Registo'}</h3>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <select value={type} onChange={(e) => setType(e.target.value as TransactionType)} className="bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500">
              <option value={TransactionType.EXPENSE}>Saída</option>
              <option value={TransactionType.INCOME}>Entrada</option>
            </select>
            <div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00 €"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setErrors(p => ({ ...p, amount: undefined })); }}
                className={`w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border outline-none focus:ring-2 focus:ring-indigo-500 ${errors.amount ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-700'}`}
              />
              {errors.amount && <p className="text-[10px] text-rose-400 font-bold mt-1 ml-2">{errors.amount}</p>}
            </div>
          </div>
          <div>
            <input
              type="date"
              value={date}
              onChange={(e) => { setDate(e.target.value); setErrors(p => ({ ...p, date: undefined })); }}
              className={`w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border outline-none focus:ring-2 focus:ring-indigo-500 ${errors.date ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-700'}`}
            />
            {errors.date && <p className="text-[10px] text-rose-400 font-bold mt-1 ml-2">{errors.date}</p>}
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-slate-800/40 rounded-2xl p-4 md:p-5 text-white border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500">
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detalhes..." className="w-full bg-slate-800/40 rounded-2xl p-5 md:p-6 text-white border border-slate-700 min-h-[100px] resize-none outline-none focus:ring-2 focus:ring-indigo-500" />
          <button type="submit" className="w-full bg-indigo-600 py-4 md:py-6 rounded-2xl md:rounded-3xl text-white font-black uppercase tracking-widest shadow-2xl hover:bg-indigo-500 transition-all">Confirmar</button>
        </form>
      </div>
    </div>
  );
};
