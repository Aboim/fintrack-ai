import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategorySummary } from '../../types';

interface PieChartSectionProps {
  expenseByCategory: CategorySummary[];
}

export const PieChartSection: React.FC<PieChartSectionProps> = ({ expenseByCategory }) => (
  <div className="bg-[#1e293b] p-6 md:p-12 rounded-[2rem] md:rounded-[3rem] border border-slate-800 shadow-2xl">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
      <h3 className="text-xl md:text-2xl font-black text-white">Análise de Despesas</h3>
      <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-400 px-4 py-1.5 rounded-full uppercase">Top 10 Categorias</span>
    </div>
    <div className="h-[280px] md:h-[340px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={expenseByCategory}
            cx="50%" cy="50%"
            innerRadius={window.innerWidth < 768 ? 70 : 95}
            outerRadius={window.innerWidth < 768 ? 100 : 135}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {expenseByCategory.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', backgroundColor: '#0f172a', color: '#fff' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
);
