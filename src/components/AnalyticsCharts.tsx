import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RechartsPie, 
  Pie, 
  Cell, 
  Legend, 
  ComposedChart, 
  Line, 
  ScatterChart, 
  Scatter 
} from 'recharts';
import { TradeCampaign } from '../types';
import { calculateCampaignMetrics, formatCurrency, formatMultiplier } from '../utils/calculations';
import { BarChart3, PieChart as PieIcon, Zap, TrendingUp } from 'lucide-react';

interface AnalyticsChartsProps {
  campaigns: TradeCampaign[];
}

const COLORS = ['#10b981', '#06b6d4', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1'];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ campaigns }) => {
  // 1. Chart Data: Sales Comparison per Campaign
  const salesComparisonData = campaigns.map((c) => {
    const m = calculateCampaignMetrics(c);
    return {
      name: c.nomeAcao.length > 22 ? `${c.nomeAcao.substring(0, 20)}...` : c.nomeAcao,
      vendaBase: c.vendas.vendaBaseR$,
      vendaRealizada: c.vendas.vendaRealizadaR$,
      vendaIncremental: m.vendaIncrementalR$,
      roiMultiplicador: Number(m.roiMultiplicadorVenda.toFixed(2)),
    };
  });

  // 2. Chart Data: Investment Breakdown across all campaigns
  const totalRebate = campaigns.reduce((acc, c) => acc + (c.investimentos.rebateDesconto || 0), 0);
  const totalPOP = campaigns.reduce((acc, c) => acc + (c.investimentos.materialPOP || 0), 0);
  const totalTabloide = campaigns.reduce((acc, c) => acc + (c.investimentos.midiaTabloide || 0), 0);
  const totalPromotores = campaigns.reduce((acc, c) => acc + (c.investimentos.equipePromotores || 0), 0);
  const totalOutros = campaigns.reduce((acc, c) => acc + (c.investimentos.outrosInvestimentos || 0), 0);

  const investmentBreakdownData = [
    { name: 'Rebate / Desconto Nota', value: totalRebate },
    { name: 'Material POP & Displays', value: totalPOP },
    { name: 'Encarte, Tabloide & Mídia', value: totalTabloide },
    { name: 'Promotores & Degustação', value: totalPromotores },
    { name: 'Outras Verbas de Trade', value: totalOutros },
  ].filter((item) => item.value > 0);

  // 3. Chart Data: ROI & Incremental Sales by Channel
  const channelMap: Record<string, { investimento: number; vendaIncremental: number; count: number }> = {};
  campaigns.forEach((c) => {
    const m = calculateCampaignMetrics(c);
    if (!channelMap[c.canal]) {
      channelMap[c.canal] = { investimento: 0, vendaIncremental: 0, count: 0 };
    }
    channelMap[c.canal].investimento += m.investimentoTotalR$;
    channelMap[c.canal].vendaIncremental += m.vendaIncrementalR$;
    channelMap[c.canal].count += 1;
  });

  const roiByChannelData = Object.entries(channelMap).map(([canal, data]) => {
    const roiMultiplier = data.investimento > 0 ? data.vendaIncremental / data.investimento : 0;
    return {
      canal: canal.split('&')[0].trim(),
      investimento: data.investimento,
      vendaIncremental: data.vendaIncremental,
      roiMultiplier: Number(roiMultiplier.toFixed(2)),
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-[#0f172a] border border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>Painel de Business Intelligence & Analytics de Trade</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Visualização gráfica da eficiência de investimentos, retorno de faturamento incremental e alocação de verbas.
          </p>
        </div>
      </div>

      {/* Grid of 2 Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Baseline vs Actual Sales per Campaign */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Venda Base vs Venda Executada (R$)</span>
            </h3>
            <p className="text-[11px] text-slate-400">Comparativo de faturamento histórico vs faturamento obtido com a ação</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesComparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.6} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} interval={0} angle={-15} textAnchor="end" />
                <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(value: any) => [formatCurrency(Number(value)), '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="vendaBase" name="Venda Base (R$)" fill="#334155" radius={[4, 4, 0, 0]} />
                <Bar dataKey="vendaRealizada" name="Venda Realizada (R$)" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Investment Breakdown Donut Chart */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
              <PieIcon className="w-4 h-4 text-indigo-400" />
              <span>Composição dos Investimentos de Trade (R$)</span>
            </h3>
            <p className="text-[11px] text-slate-400">Distribuição do orçamento de trade entre rebates, POP, encartes e promotores</p>
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPie>
                <Pie
                  data={investmentBreakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {investmentBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Investimento']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </RechartsPie>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Chart 3: ROI Multiplier and Incremental Sales by Channel */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 shadow-2xl">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span>Retorno de Investimento (ROI Multiplicador) por Canal de Vendas</span>
          </h3>
          <p className="text-[11px] text-slate-400">
            Mede quantos reais de venda incremental foram gerados para cada R$ 1,00 investido em cada canal
          </p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={roiByChannelData} margin={{ top: 15, right: 20, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.6} />
              <XAxis dataKey="canal" stroke="#94a3b8" fontSize={11} />
              <YAxis yAxisId="left" stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} />
              <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={10} tickFormatter={(v) => `${v}x`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                formatter={(value: any, name: any) => {
                  if (name === 'ROI Multiplicador') return [`${value}x (R$ Incremental / R$ 1)`, name];
                  return [formatCurrency(Number(value)), name];
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar yAxisId="left" dataKey="vendaIncremental" name="Venda Incremental (R$)" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="roiMultiplier" name="ROI Multiplicador" stroke="#10b981" strokeWidth={3} dot={{ r: 6, fill: '#10b981' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
