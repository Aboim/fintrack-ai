import React from 'react';
import { SparklesIcon } from '@heroicons/react/24/outline';

interface AIInsightsPanelProps {
  insights: string | null;
  loadingInsights: boolean;
  onGenerate: () => void;
}

export const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ insights, loadingInsights, onGenerate }) => (
  <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 md:p-12 rounded-[2rem] md:rounded-[3.5rem] text-white shadow-2xl lg:sticky lg:top-12 flex flex-col min-h-[400px]">
    <div className="flex items-center gap-4 mb-8">
      <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
        <SparklesIcon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-2xl md:text-3xl font-black tracking-tighter uppercase leading-none">AI Insights</h3>
    </div>
    <p className="text-indigo-100 text-sm md:text-lg font-medium leading-snug mb-10 md:mb-12 opacity-90 italic">Análise baseada nos seus dados reais.</p>
    <button
      disabled={loadingInsights}
      onClick={onGenerate}
      className="w-full bg-white py-4 md:py-5 rounded-2xl md:rounded-[1.75rem] text-indigo-700 font-black text-xs md:text-sm uppercase tracking-widest hover:bg-indigo-50 transition-all active:scale-95"
    >
      {loadingInsights ? 'A analisar...' : 'Gerar Análise'}
    </button>
    {insights && (
      <div className="flex-1 bg-indigo-950/40 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border border-white/5 text-xs md:text-sm leading-loose text-indigo-50 italic overflow-y-auto mt-8">
        <div className="whitespace-pre-wrap">{insights}</div>
      </div>
    )}
  </div>
);
