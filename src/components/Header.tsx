import React from 'react';
import {
  PlusIcon, WalletIcon, CircleStackIcon, ArrowUpTrayIcon, AdjustmentsHorizontalIcon,
} from '@heroicons/react/24/outline';

interface HeaderProps {
  saveStatus: 'idle' | 'saving' | 'success';
  onSave: () => void;
  onExport: () => void;
  onOpenCategories: () => void;
  onOpenAdd: () => void;
}

export const Header: React.FC<HeaderProps> = ({ saveStatus, onSave, onExport, onOpenCategories, onOpenAdd }) => (
  <header className="px-4 md:px-12 py-6 md:py-10 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 transform rotate-3">
        <WalletIcon className="w-6 h-6 md:w-7 md:h-7 text-white" />
      </div>
      <h1 className="text-xl md:text-2xl font-[900] tracking-tighter text-white uppercase">
        FINTRACK <span className="text-indigo-500">AI</span>
      </h1>
    </div>
    <div className="flex items-center gap-3 md:gap-4 w-full sm:w-auto">
      <button onClick={onSave} title="Gravar nos Ficheiros JSON" className={`flex-1 sm:flex-none p-3 transition-all rounded-xl ${saveStatus === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800/40 text-slate-400 hover:text-white'}`}>
        <CircleStackIcon className={`mx-auto w-6 h-6 ${saveStatus === 'saving' ? 'animate-pulse' : ''}`} />
      </button>
      <button onClick={onExport} title="Exportar Backup JSON" className="flex-1 sm:flex-none p-3 text-slate-400 hover:text-white transition-all bg-slate-800/40 rounded-xl">
        <ArrowUpTrayIcon className="mx-auto w-6 h-6" />
      </button>
      <button onClick={onOpenCategories} className="flex-1 sm:flex-none p-3 text-slate-400 hover:text-white transition-all bg-slate-800/40 rounded-xl">
        <AdjustmentsHorizontalIcon className="mx-auto w-6 h-6" />
      </button>
      <button onClick={onOpenAdd} className="flex-[3] sm:flex-none bg-indigo-600 px-6 md:px-8 py-3 md:py-3.5 rounded-xl md:rounded-[1.25rem] text-white font-black text-xs md:text-sm tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-indigo-50 transition-all shadow-xl shadow-indigo-600/20">
        <PlusIcon className="w-5 h-5 stroke-[4px]" />
        <span className="hidden xs:inline">Novo</span> Lançamento
      </button>
    </div>
  </header>
);
