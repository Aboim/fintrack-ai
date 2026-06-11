import React, { useRef, useState } from 'react';
import { TransactionType, Transaction } from '../../types';
import { ArrowDownTrayIcon, DocumentArrowUpIcon } from '@heroicons/react/24/outline';
import * as XLSX from 'xlsx';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (transactions: Transaction[]) => void;
}

type ImportTab = 'json' | 'excel';

const normalizeAmount = (raw: any): number => {
  if (raw === undefined || raw === null) return 0;
  if (typeof raw === 'number') return Math.abs(raw);
  const normalized = Number(String(raw).replace(/\./g, '').replace(',', '.'));
  return isNaN(normalized) ? 0 : Math.abs(normalized);
};

const normalizeDate = (raw: any): string => {
  if (!raw) return new Date().toISOString().split('T')[0];
  if (typeof raw === 'number') {
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + raw * 86400000);
    return date.toISOString().split('T')[0];
  }
  const str = String(raw).trim();
  const ddmmyyyy = str.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (ddmmyyyy) return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return str;
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
  return new Date().toISOString().split('T')[0];
};

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [tab, setTab] = useState<ImportTab>('excel');
  const [incomeFile, setIncomeFile] = useState<File | null>(null);
  const [expenseFile, setExpenseFile] = useState<File | null>(null);
  const [excelIncomeFile, setExcelIncomeFile] = useState<File | null>(null);
  const [excelExpenseFile, setExcelExpenseFile] = useState<File | null>(null);
  const incomeInputRef = useRef<HTMLInputElement>(null);
  const expenseInputRef = useRef<HTMLInputElement>(null);
  const excelIncomeInputRef = useRef<HTMLInputElement>(null);
  const excelExpenseInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const parseExcelRows = (file: File, type: TransactionType): Promise<Transaction[]> => {
    return new Promise(async (resolve) => {
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rawRows = XLSX.utils.sheet_to_json<any>(sheet, { defval: '' });

        const transactions: Transaction[] = rawRows.map((row: any) => {
          const lowerRow: Record<string, any> = {};
          Object.keys(row).forEach(k => { lowerRow[k.trim().toLowerCase()] = row[k]; });

          return {
            id: Math.random().toString(36).substr(2, 9),
            type,
            amount: normalizeAmount(
              lowerRow['amount'] ?? lowerRow['montante'] ?? lowerRow['valor'] ?? lowerRow['quantia'] ?? 0
            ),
            category: String(
              lowerRow['category'] ?? lowerRow['categoria'] ?? lowerRow['categoría'] ?? (type === TransactionType.INCOME ? 'Salário' : 'Outros')
            ),
            date: normalizeDate(lowerRow['date'] ?? lowerRow['data'] ?? lowerRow['fecha']),
            description: String(
              lowerRow['description'] ?? lowerRow['descricao'] ?? lowerRow['descrição'] ?? lowerRow['descripción'] ?? lowerRow['descripcion'] ?? lowerRow['notas'] ?? lowerRow['obs'] ?? ''
            ),
          };
        });
        resolve(transactions);
      } catch (err) {
        console.error('Erro no ficheiro Excel', type, err);
        resolve([]);
      }
    });
  };

  const processJsonFiles = async () => {
    const newTransactions: Transaction[] = [];

    const readFile = (file: File, type: TransactionType): Promise<void> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const json = JSON.parse(e.target?.result as string);
            const items = (Array.isArray(json) ? json : [json]).map((t: any) => ({
              id: Math.random().toString(36).substr(2, 9),
              type,
              amount: normalizeAmount(t.amount ?? t.Amount ?? '0'),
              category: t.category || (type === TransactionType.INCOME ? 'Salário' : 'Outros'),
              date: normalizeDate(t.date || t.DATE),
              description: t.description || '',
            }));
            newTransactions.push(...items);
          } catch (err) { console.error('Erro no ficheiro', type, err); }
          resolve();
        };
        reader.readAsText(file);
      });
    };

    if (incomeFile) await readFile(incomeFile, TransactionType.INCOME);
    if (expenseFile) await readFile(expenseFile, TransactionType.EXPENSE);

    if (newTransactions.length > 0) {
      onImport(newTransactions);
      onClose();
      setIncomeFile(null);
      setExpenseFile(null);
    }
  };

  const processExcelFiles = async () => {
    const newTransactions: Transaction[] = [];

    if (excelIncomeFile) {
      const incomes = await parseExcelRows(excelIncomeFile, TransactionType.INCOME);
      newTransactions.push(...incomes);
    }
    if (excelExpenseFile) {
      const expenses = await parseExcelRows(excelExpenseFile, TransactionType.EXPENSE);
      newTransactions.push(...expenses);
    }

    if (newTransactions.length > 0) {
      onImport(newTransactions);
      onClose();
      setExcelIncomeFile(null);
      setExcelExpenseFile(null);
    }
  };

  const tabClass = (t: ImportTab) =>
    `flex-1 py-3 text-[10px] md:text-xs font-black uppercase tracking-[0.1em] rounded-xl transition-all ${
      tab === t ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white'
    }`;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative bg-[#1e293b] w-full max-w-sm rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 shadow-2xl border border-slate-800">
        <div className="flex items-center gap-3 mb-6 md:mb-8">
          <ArrowDownTrayIcon className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg font-bold text-white tracking-tight">Importação Rápida</h3>
        </div>

        <div className="flex bg-[#0f172a] rounded-xl p-1 mb-6">
          <button onClick={() => setTab('excel')} className={tabClass('excel')}>Excel</button>
          <button onClick={() => setTab('json')} className={tabClass('json')}>JSON</button>
        </div>

        {tab === 'json' ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Entradas</label>
              <div onClick={() => incomeInputRef.current?.click()} className="border-2 border-dashed border-slate-700/50 rounded-[1.25rem] p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-800/40 transition-all">
                <DocumentArrowUpIcon className="w-5 h-5 text-slate-400" />
                <span className="text-[10px] md:text-xs font-semibold text-slate-400 truncate">{incomeFile ? incomeFile.name : 'Selecione o JSON...'}</span>
              </div>
              <input type="file" ref={incomeInputRef} onChange={(e) => setIncomeFile(e.target.files?.[0] || null)} accept=".json" className="hidden" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Saídas</label>
              <div onClick={() => expenseInputRef.current?.click()} className="border-2 border-dashed border-slate-700/50 rounded-[1.25rem] p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-800/40 transition-all">
                <DocumentArrowUpIcon className="w-5 h-5 text-slate-400" />
                <span className="text-[10px] md:text-xs font-semibold text-slate-400 truncate">{expenseFile ? expenseFile.name : 'Selecione o JSON...'}</span>
              </div>
              <input type="file" ref={expenseInputRef} onChange={(e) => setExpenseFile(e.target.files?.[0] || null)} accept=".json" className="hidden" />
            </div>
            <button onClick={processJsonFiles} disabled={!incomeFile && !expenseFile} className="w-full bg-[#243147] py-4 md:py-5 rounded-[1.25rem] text-[#475569] font-black text-[10px] md:text-xs uppercase tracking-[0.1em] transition-all mt-4 hover:bg-indigo-600 hover:text-white disabled:opacity-50">
              Processar Arquivos
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Entradas (incomes.xlsx)</label>
              <div onClick={() => excelIncomeInputRef.current?.click()} className="border-2 border-dashed border-slate-700/50 rounded-[1.25rem] p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-800/40 transition-all">
                <DocumentArrowUpIcon className="w-5 h-5 text-slate-400" />
                <span className="text-[10px] md:text-xs font-semibold text-slate-400 truncate">{excelIncomeFile ? excelIncomeFile.name : 'Selecione incomes.xlsx...'}</span>
              </div>
              <input type="file" ref={excelIncomeInputRef} onChange={(e) => setExcelIncomeFile(e.target.files?.[0] || null)} accept=".xlsx,.xls" className="hidden" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Saídas (expenses.xlsx)</label>
              <div onClick={() => excelExpenseInputRef.current?.click()} className="border-2 border-dashed border-slate-700/50 rounded-[1.25rem] p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-800/40 transition-all">
                <DocumentArrowUpIcon className="w-5 h-5 text-slate-400" />
                <span className="text-[10px] md:text-xs font-semibold text-slate-400 truncate">{excelExpenseFile ? excelExpenseFile.name : 'Selecione expenses.xlsx...'}</span>
              </div>
              <input type="file" ref={excelExpenseInputRef} onChange={(e) => setExcelExpenseFile(e.target.files?.[0] || null)} accept=".xlsx,.xls" className="hidden" />
            </div>

            <div className="bg-[#0f172a] rounded-xl p-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Colunas reconhecidas</p>
              <p className="text-[10px] text-slate-600 leading-relaxed">
                Amount/Montante/Valor, Date/Data, Category/Categoria, Description/Descrição/Notas
              </p>
            </div>

            <button
              onClick={processExcelFiles}
              disabled={!excelIncomeFile && !excelExpenseFile}
              className="w-full bg-[#243147] py-4 md:py-5 rounded-[1.25rem] text-[#475569] font-black text-[10px] md:text-xs uppercase tracking-[0.1em] transition-all mt-4 hover:bg-indigo-600 hover:text-white disabled:opacity-50"
            >
              Importar Excel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
