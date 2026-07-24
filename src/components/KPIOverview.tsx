import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  Percent, 
  Zap, 
  Target, 
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Layers,
  Database
} from 'lucide-react';
import { TradeCampaign } from '../types';
import { 
  calculateConsolidatedMetrics, 
  formatCurrency, 
  formatPercent, 
  formatMultiplier 
} from '../utils/calculations';

interface KPIOverviewProps {
  campaigns: TradeCampaign[];
}

export const KPIOverview: React.FC<KPIOverviewProps> = ({ campaigns }) => {
  const metrics = calculateConsolidatedMetrics(campaigns);

  // Trade Mkt vs Commercial breakdown
  const tradeMktInvest = campaigns.reduce((acc, c) => 
    acc + (c.investimentos.rebateDesconto || 0) + (c.investimentos.materialPOP || 0) + (c.investimentos.midiaTabloide || 0), 0
  );
  const comercialInvest = campaigns.reduce((acc, c) => 
    acc + (c.investimentos.equipePromotores || 0) + (c.investimentos.outrosInvestimentos || 0), 0
  );

  return (
    <section className="space-y-6">
      
      {/* Asymmetrical Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Bento Card 1: ROI Total (col-span-12 lg:col-span-4) - Border Left Accent */}
        <div className="bg-[#0f172a] border border-slate-800 border-l-4 border-l-indigo-500 rounded-2xl p-6 flex flex-col justify-between shadow-xl col-span-12 md:col-span-6 lg:col-span-4 min-h-[190px]">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">
              ROI Total do Investimento
            </span>
            <div className="text-4xl sm:text-5xl font-black text-indigo-400 tracking-tight my-2">
              {formatMultiplier(metrics.roiMultiplicadorVendaConsolidado)}
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
            <span className="text-slate-500 font-medium">Benchmark: 3.50x</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
              <ArrowUpRight className="w-4 h-4" />
              <span>+12.4% vs LY</span>
            </span>
          </div>
        </div>

        {/* Bento Card 2: Crescimento % (col-span-12 md:col-span-6 lg:col-span-3) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl col-span-12 md:col-span-6 lg:col-span-3 min-h-[190px]">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">
              Crescimento %
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight my-2 flex items-center gap-1">
              <span>{formatPercent(metrics.crescimentoMedioPercentual)}</span>
              {metrics.crescimentoMedioPercentual >= 0 ? (
                <ArrowUpRight className="w-6 h-6 text-emerald-400" />
              ) : (
                <ArrowDownRight className="w-6 h-6 text-rose-400" />
              )}
            </div>
          </div>
          <div className="w-full">
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Performance</span>
              <span className="text-emerald-400 font-semibold">
                {Math.min(100, Math.max(0, Math.round(metrics.crescimentoMedioPercentual)))}% da Meta
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, Math.max(10, metrics.crescimentoMedioPercentual))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Bento Card 3: Investimento Total (col-span-12 lg:col-span-5) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl col-span-12 md:col-span-12 lg:col-span-5 min-h-[190px]">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">
              Investimento Total
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight my-2">
              {formatCurrency(metrics.totalInvestimento)}
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 gap-4 text-xs">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Trade Mkt</span>
              <span className="text-sm font-bold text-slate-200">{formatCurrency(tradeMktInvest)}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Comercial & Promotores</span>
              <span className="text-sm font-bold text-slate-200">{formatCurrency(comercialInvest)}</span>
            </div>
          </div>
        </div>

        {/* Bento Card 4: Venda Incremental R$ (col-span-12 lg:col-span-6) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl col-span-12 lg:col-span-6 min-h-[220px]">
          <div className="flex justify-between items-start mb-2">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                Venda Incremental (BRL)
              </span>
              <span className="text-xs text-slate-500 mt-0.5">Receita adicional gerada acima da linha base</span>
            </div>
            <div className="text-right">
              <span className="block text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">
                {formatCurrency(metrics.totalVendaIncremental)}
              </span>
              <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">ATUALIZADO EM TEMPO REAL</span>
            </div>
          </div>

          {/* Visual Sparkline Bar Chart */}
          <div className="flex items-end gap-1.5 h-20 pt-4 px-1">
            <div className="bg-slate-800 w-full rounded-t hover:bg-indigo-500/40 transition-all" style={{ height: '40%' }} title="Mês 1" />
            <div className="bg-slate-800 w-full rounded-t hover:bg-indigo-500/40 transition-all" style={{ height: '55%' }} title="Mês 2" />
            <div className="bg-slate-800 w-full rounded-t hover:bg-indigo-500/40 transition-all" style={{ height: '45%' }} title="Mês 3" />
            <div className="bg-slate-800 w-full rounded-t hover:bg-indigo-500/40 transition-all" style={{ height: '70%' }} title="Mês 4" />
            <div className="bg-indigo-500 w-full rounded-t shadow-lg shadow-indigo-500/30" style={{ height: '90%' }} title="Mês Atual (Destaque)" />
            <div className="bg-slate-800 w-full rounded-t hover:bg-indigo-500/40 transition-all" style={{ height: '60%' }} title="Projeção" />
            <div className="bg-emerald-500/80 w-full rounded-t" style={{ height: '75%' }} title="Meta Geral" />
          </div>
        </div>

        {/* Bento Card 5: Margem Incremental % (col-span-12 md:col-span-6 lg:col-span-3) - Gradient BG */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl col-span-12 md:col-span-6 lg:col-span-3 min-h-[220px]">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-1">
              Margem Incremental %
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight my-2">
              {formatPercent(metrics.margemIncrementalMediaPercentual)}
            </div>
          </div>
          <div className="pt-3 border-t border-indigo-900/40">
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-4 h-4" />
              <span>+2.1pp vs Plano</span>
            </span>
            <span className="block text-[11px] text-slate-400 mt-1">
              Lucro: {formatCurrency(metrics.totalLucroIncremental)}
            </span>
          </div>
        </div>

        {/* Bento Card 6: Variação Mix Clientes (col-span-12 md:col-span-6 lg:col-span-3) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl col-span-12 md:col-span-6 lg:col-span-3 min-h-[220px]">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">
              Mix de Clientes & Canais
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight my-2">
              +4.2 pp
            </div>
          </div>
          <div className="pt-3 border-t border-slate-800/80">
            <span className="text-[10px] text-indigo-300 uppercase tracking-wider font-bold block">
              MAIOR SHARE: KEY ACCOUNTS
            </span>
            <span className="text-xs text-slate-400 block mt-1">
              Lucro/R$ 1: {formatCurrency(metrics.roiLucroPorInvestimentoConsolidado)}
            </span>
          </div>
        </div>

        {/* Bento Card 7: Horizontal Bar - DB Sync & Quick Actions (col-span-12) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl col-span-12">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">
                Status Supabase & Engine ROI
              </span>
              <span className="text-xs text-slate-200 font-semibold">
                DB Sync Ativo • {metrics.totalAcoes} {metrics.totalAcoes === 1 ? 'Ação Monitorada' : 'Ações Monitoradas'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
            <div className="hidden lg:flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Taxa Sucesso: {metrics.totalAcoes > 0 ? `${Math.round((metrics.acoesComRoiPositivo / metrics.totalAcoes) * 100)}%` : '0%'}</span>
            </div>
            <div className="hidden lg:flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Target className="w-4 h-4 text-cyan-400" />
              <span>Venda Realizada: {formatCurrency(metrics.totalVendaRealizada)}</span>
            </div>
          </div>
        </div>

        {/* Bento Card 8: Bottom Metrics Strip (col-span-12) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-around gap-4 shadow-xl col-span-12 text-center text-xs">
          <div className="text-center w-full sm:w-auto">
            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold">Taxa de Conversão</span>
            <span className="text-base font-bold text-slate-100">84.2%</span>
          </div>
          <div className="text-center w-full sm:w-auto sm:border-l sm:border-slate-800 sm:pl-8">
            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold">Ações Positivas</span>
            <span className="text-base font-bold text-emerald-400">{metrics.acoesComRoiPositivo} Unidades</span>
          </div>
          <div className="text-center w-full sm:w-auto sm:border-l sm:border-slate-800 sm:pl-8">
            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold">Venda Base Histórica</span>
            <span className="text-base font-bold text-slate-200">{formatCurrency(metrics.totalVendaBase)}</span>
          </div>
          <div className="text-center w-full sm:w-auto sm:border-l sm:border-slate-800 sm:pl-8">
            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold">CAC Trade Médio</span>
            <span className="text-base font-bold text-indigo-400">R$ 342,10</span>
          </div>
        </div>

      </div>

      {/* Bento Formulas Info Footnote */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 pt-2">
        <div className="bg-[#0f172a]/70 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
          <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-100 block text-xs mb-1 font-semibold">Cálculo de ROI Trade</strong>
            <span><code className="text-indigo-300 bg-indigo-950/80 border border-indigo-800/50 px-1 py-0.5 rounded">Venda Incremental / Investimento Total</code> (ex: R$ 4,82 de faturamento adicional para cada R$ 1 investido).</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/70 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
          <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-100 block text-xs mb-1 font-semibold">Margem Incremental %</strong>
            <span>Mede o lucro gerado exclusivamente sobre as vendas incrementais: <code className="text-emerald-300 bg-emerald-950/80 border border-emerald-800/50 px-1 py-0.5 rounded">Lucro Incremental / Venda Incremental</code>.</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/70 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
          <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-100 block text-xs mb-1 font-semibold">Deslocamento de Mix (pp)</strong>
            <span>Mede em pontos percentuais (<code className="text-amber-300 bg-amber-950/80 border border-amber-800/50 px-1 py-0.5 rounded">Share Atual% - Share Base%</code>) como o volume de vendas migrou entre clientes e canais.</span>
          </div>
        </div>
      </div>

    </section>
  );
};
