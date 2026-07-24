import React, { useState } from 'react';
import { 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight, 
  Layers, 
  TrendingUp, 
  Building2, 
  Store, 
  CheckCircle2,
  Info
} from 'lucide-react';
import { TradeCampaign, CustomerMixSummary } from '../types';
import { aggregateCustomerMixSummaries, formatCurrency, formatPercent } from '../utils/calculations';

interface CustomerMixSectionProps {
  campaigns: TradeCampaign[];
}

export const CustomerMixSection: React.FC<CustomerMixSectionProps> = ({ campaigns }) => {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('Todas');

  const activeCampaigns = selectedCampaignId === 'Todas'
    ? campaigns
    : campaigns.filter((c) => c.id === selectedCampaignId);

  const mixSummaries: CustomerMixSummary[] = aggregateCustomerMixSummaries(activeCampaigns);

  const totalBase = mixSummaries.reduce((acc, item) => acc + item.vendaBaseTotalR$, 0);
  const totalAtual = mixSummaries.reduce((acc, item) => acc + item.vendaAtualTotalR$, 0);
  const totalIncremental = totalAtual - totalBase;

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#0f172a] border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2">
            <PieChart className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Análise de Variação de Mix de Clientes & Canais
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Acompanhe o deslocamento de participação de vendas (Share %) entre clientes e canais de distribuição antes e durante as ações de Trade Marketing.
          </p>
        </div>

        {/* Filter dropdown */}
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-400 font-medium">Filtrar Ação:</span>
          <select
            value={selectedCampaignId}
            onChange={(e) => setSelectedCampaignId(e.target.value)}
            className="bg-[#020617] border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
          >
            <option value="Todas">Todas as Ações Consolidadas</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nomeAcao} ({c.clientePrincipal})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Mix Summary Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0f172a] border border-slate-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-widest block">Venda Base Consolidada</span>
          <span className="text-2xl font-black text-slate-100 mt-1 block tracking-tight">{formatCurrency(totalBase)}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">100.0% da Base Inicial</span>
        </div>

        <div className="bg-[#0f172a] border border-slate-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-widest block">Venda Realizada com Ação</span>
          <span className="text-2xl font-black text-emerald-400 mt-1 block tracking-tight">{formatCurrency(totalAtual)}</span>
          <span className="text-[11px] text-emerald-400 font-semibold block mt-0.5">
            +{((totalIncremental / (totalBase || 1)) * 100).toFixed(1)}% de Crescimento Total
          </span>
        </div>

        <div className="bg-[#0f172a] border border-slate-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-widest block">Venda Incremental Total</span>
          <span className="text-2xl font-black text-indigo-400 mt-1 block tracking-tight">{formatCurrency(totalIncremental)}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">Faturamento adicional gerado</span>
        </div>
      </div>

      {/* Customer Mix Table & Share Progress Bars */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-200 flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-indigo-400" />
            <span>Matriz de Deslocamento de Share (%) por Cliente / Canal</span>
          </h3>
          <span className="text-xs text-slate-400">
            {mixSummaries.length} {mixSummaries.length === 1 ? 'Cliente/Canal' : 'Clientes/Canais'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                <th className="p-3">Cliente / Canal</th>
                <th className="p-3 text-right">Venda Base (R$)</th>
                <th className="p-3 text-center">Share Base (%)</th>
                <th className="p-3 text-right">Venda Atual (R$)</th>
                <th className="p-3 text-center">Share Atual (%)</th>
                <th className="p-3 text-center">Variação (pp)</th>
                <th className="p-3 text-right">Venda Incremental</th>
                <th className="p-3">Distribuição Relativa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {mixSummaries.map((item) => {
                const isGain = item.variacaoPp >= 0;

                return (
                  <tr key={item.clienteOuCanal} className="hover:bg-slate-800/50 transition-colors">
                    
                    {/* Customer Name */}
                    <td className="p-3 font-bold text-slate-100">
                      <div className="flex items-center space-x-2">
                        <Store className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{item.clienteOuCanal}</span>
                      </div>
                    </td>

                    {/* Baseline Sales */}
                    <td className="p-3 text-right font-mono text-slate-300">
                      {formatCurrency(item.vendaBaseTotalR$)}
                    </td>

                    {/* Baseline Share */}
                    <td className="p-3 text-center font-mono text-slate-400 font-semibold">
                      {item.shareBasePercentual.toFixed(1)}%
                    </td>

                    {/* Actual Sales */}
                    <td className="p-3 text-right font-mono text-emerald-300 font-bold">
                      {formatCurrency(item.vendaAtualTotalR$)}
                    </td>

                    {/* Actual Share */}
                    <td className="p-3 text-center font-mono text-emerald-400 font-bold">
                      {item.shareAtualPercentual.toFixed(1)}%
                    </td>

                    {/* Variation in Percentage Points (pp) */}
                    <td className="p-3 text-center font-mono font-bold">
                      <span className={`inline-flex items-center space-x-0.5 px-2 py-0.5 rounded ${
                        isGain 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {isGain ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        <span>{isGain ? '+' : ''}{item.variacaoPp.toFixed(1)} pp</span>
                      </span>
                    </td>

                    {/* Incremental Sales */}
                    <td className="p-3 text-right font-mono font-bold text-cyan-400">
                      {formatCurrency(item.vendaIncrementalR$)}
                    </td>

                    {/* Visual Progress Bar Share Comparison */}
                    <td className="p-3 w-48">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>Base: {item.shareBasePercentual.toFixed(1)}%</span>
                          <span className="font-bold text-emerald-400">Atual: {item.shareAtualPercentual.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 flex">
                          <div 
                            className="bg-emerald-500 h-full transition-all duration-500" 
                            style={{ width: `${Math.min(100, item.shareAtualPercentual)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explanatory Note */}
      <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl flex items-start space-x-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-100 font-semibold block mb-0.5">
            O que significa a variação em pontos percentuais (pp)?
          </strong>
          <span>
            Se um cliente representava 20.0% das vendas totais no período base e passou a representar 35.0% durante a promoção, ele teve um ganho de mix de <strong>+15.0 pp</strong> (pontos percentuais). Isso indica eficácia na conversão de shopper e alavancagem de sell-out naquele cliente específico.
          </span>
        </div>
      </div>

    </div>
  );
};
