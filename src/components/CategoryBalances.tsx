import React from 'react';

interface CategoryBalance {
  name: string;
  balance: number;
}

interface CategoryBalancesProps {
  categoryBalances: CategoryBalance[];
}

export const CategoryBalances: React.FC<CategoryBalancesProps> = ({ categoryBalances }) => (
  <div className="bg-[#1e293b] p-6 md:p-12 rounded-[2rem] md:rounded-[3rem] border border-slate-800 shadow-2xl">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
      <h3 className="text-xl md:text-2xl font-black text-white">Saldos por Categoria</h3>
      <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full uppercase">Resumo por Categoria</span>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {categoryBalances.length === 0 ? (
        <div className="col-span-full text-center py-10 text-slate-500 font-bold uppercase tracking-widest text-xs">
          Sem dados para exibir.
        </div>
      ) : (
        categoryBalances.map((item) => (
          <div key={item.name} className="flex items-center justify-between p-4 md:p-5 bg-slate-800/40 rounded-2xl border border-slate-700/50 hover:border-slate-600 transition-all">
            <span className="text-xs md:text-sm font-bold text-slate-300 uppercase tracking-wider truncate mr-2">{item.name}</span>
            <span className={`text-sm md:text-base font-black whitespace-nowrap ${item.balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {item.balance >= 0 ? '+' : ''}{item.balance.toFixed(2)}&euro;
            </span>
          </div>
        ))
      )}
    </div>
  </div>
);
