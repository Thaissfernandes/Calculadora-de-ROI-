import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Printer, 
  Check, 
  FileJson,
  Sparkles
} from 'lucide-react';
import { TradeCampaign } from '../types';
import { calculateCampaignMetrics, formatCurrency } from '../utils/calculations';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaigns: TradeCampaign[];
  onImportCampaigns: (imported: TradeCampaign[]) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  campaigns,
  onImportCampaigns,
}) => {
  const [importedJson, setImportedJson] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Nome da Acao',
      'Canal',
      'Cliente Principal',
      'Data Inicio',
      'Data Fim',
      'Status',
      'Investimento Total (R$)',
      'Rebate/Desconto (R$)',
      'Material POP (R$)',
      'Encarte/Tabloide (R$)',
      'Promotores (R$)',
      'Venda Base (R$)',
      'Venda Executada (R$)',
      'Venda Incremental (R$)',
      'Crescimento (%)',
      'Margem Base (%)',
      'Margem Executada (%)',
      'Margem Incremental (%)',
      'ROI Multiplicador Venda',
      'ROI Financeiro (%)'
    ];

    const rows = campaigns.map((c) => {
      const m = calculateCampaignMetrics(c);
      return [
        c.id,
        `"${c.nomeAcao.replace(/"/g, '""')}"`,
        `"${c.canal}"`,
        `"${c.clientePrincipal.replace(/"/g, '""')}"`,
        c.dataInicio,
        c.dataFim,
        c.status,
        m.investimentoTotalR$,
        c.investimentos.rebateDesconto || 0,
        c.investimentos.materialPOP || 0,
        c.investimentos.midiaTabloide || 0,
        c.investimentos.equipePromotores || 0,
        c.vendas.vendaBaseR$,
        c.vendas.vendaRealizadaR$,
        m.vendaIncrementalR$,
        m.crescimentoPercentual.toFixed(2),
        c.vendas.margemBasePercentual,
        c.vendas.margemRealizadaPercentual,
        m.margemIncrementalPercentual.toFixed(2),
        m.roiMultiplicadorVenda.toFixed(2),
        m.roiFinanceiroPercentual.toFixed(2)
      ].join(';');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `trade_marketing_roi_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export JSON Backup
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(campaigns, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `backup_trade_campaigns_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON Backup
  const handleImportJSON = () => {
    try {
      const parsed = JSON.parse(importedJson);
      if (Array.isArray(parsed)) {
        onImportCampaigns(parsed);
        setImportStatus(`Sucesso! ${parsed.length} ações importadas.`);
        setTimeout(() => {
          setImportStatus(null);
          onClose();
        }, 1500);
      } else {
        setImportStatus('Formato JSON inválido. Esperado um array de campanhas.');
      }
    } catch (e) {
      setImportStatus('Erro ao ler JSON. Verifique a formatação do arquivo.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-auto flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Exportação de Relatórios & Backup
              </h2>
              <p className="text-xs text-slate-400">
                Exporte dados para Excel (CSV), crie backups em JSON ou restaure campanhas.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-xs">
          
          {/* Quick Export Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* CSV Button */}
            <button
              onClick={handleExportCSV}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/50 text-left transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <FileSpreadsheet className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono">.CSV (Excel)</span>
              </div>
              <div>
                <strong className="text-slate-100 block text-sm">Exportar Planilha CSV</strong>
                <span className="text-slate-400 text-[11px] block">Ideal para Excel, Google Sheets ou PowerBI</span>
              </div>
            </button>

            {/* JSON Button */}
            <button
              onClick={handleExportJSON}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/50 text-left transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <FileJson className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-mono">.JSON</span>
              </div>
              <div>
                <strong className="text-slate-100 block text-sm">Backup Completo em JSON</strong>
                <span className="text-slate-400 text-[11px] block">Salva estrutura de mix e investimentos</span>
              </div>
            </button>

          </div>

          {/* Import Section */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <h3 className="font-bold text-slate-200 text-xs flex items-center space-x-2">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Importar / Restaurar do JSON</span>
            </h3>

            <textarea
              rows={3}
              value={importedJson}
              onChange={(e) => setImportedJson(e.target.value)}
              placeholder="Cole aqui o conteúdo do arquivo de backup JSON..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
            />

            {importStatus && (
              <div className="text-xs font-semibold text-amber-400 bg-amber-500/10 p-2 rounded">
                {importStatus}
              </div>
            )}

            <button
              onClick={handleImportJSON}
              disabled={!importedJson.trim()}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold rounded-lg text-xs disabled:opacity-50 transition-all"
            >
              Restaurar Dados do JSON
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
