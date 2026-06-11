import React from 'react';
import { WalletIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

interface DashboardCardsProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  formatCurrency: (v: number) => string;
}

export const DashboardCards: React.FC<DashboardCardsProps> = ({ balance, totalIncome, totalExpenses, formatCurrency }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-12">
    <div className="bg-[#1e293b] p-4 md:p-6 lg:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-800 shadow-xl flex items-center gap-4 md:gap-6 overflow-hidden">
      <div className="w-10 md:w-14 lg:w-16 h-14 md:h-18 lg:h-20 bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/20 flex-shrink-0">
        <WalletIcon className="w-6 md:w-8 lg:h-9 h-6 md:h-8 lg:h-9 text-indigo-400" />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 mb-0.5 truncate">Saldo Atual</p>
        <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-white truncate break-all leading-tight">{formatCurrency(balance)}</h2>
      </div>
    </div>
    <div className="bg-[#1e293b] p-4 md:p-6 lg:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-800 shadow-xl flex items-center gap-4 md:gap-6 overflow-hidden">
      <div className="w-10 md:w-14 lg:w-16 h-14 md:h-18 lg:h-20 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 flex-shrink-0">
        <ArrowTrendingUpIcon className="w-6 md:w-8 lg:h-9 h-6 md:h-8 lg:h-9 text-emerald-400" />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 mb-0.5 truncate">Entradas</p>
        <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-white truncate break-all leading-tight">{formatCurrency(totalIncome)}</h2>
      </div>
    </div>
    <div className="bg-[#1e293b] p-4 md:p-6 lg:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-800 shadow-xl flex items-center gap-4 md:gap-6 overflow-hidden">
      <div className="w-10 md:w-14 lg:w-16 h-14 md:h-18 lg:h-20 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 flex-shrink-0">
        <ArrowTrendingDownIcon className="w-6 md:w-8 lg:h-9 h-6 md:h-8 lg:h-9 text-rose-400" />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 mb-0.5 truncate">Saídas</p>
        <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-white truncate break-all leading-tight">{formatCurrency(totalExpenses)}</h2>
      </div>
    </div>
  </div>
);
