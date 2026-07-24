import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calculator, 
  DollarSign, 
  TrendingUp, 
  PieChart, 
  Plus, 
  Trash2, 
  Save, 
  Sparkles,
  Percent,
  HelpCircle,
  Zap,
  Tag
} from 'lucide-react';
import { TradeCampaign, CanalVendas, CampaignStatus, CustomerMixItem } from '../types';
import { calculateCampaignMetrics, formatCurrency, formatPercent, formatMultiplier } from '../utils/calculations';

interface RoiCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCampaign: (campaign: TradeCampaign) => Promise<void>;
  editingCampaign?: TradeCampaign | null;
}

const CANAIS: CanalVendas[] = [
  'Key Accounts (GKA)',
  'Atacado & Cash & Carry',
  'Varejo Regional',
  'E-commerce & Marketplace',
  'Farmácias & Drogaria',
  'Distribuidor / Pequeno Varejo',
];

const STATUS_OPTIONS: CampaignStatus[] = ['Planejada', 'Em Execução', 'Concluída', 'Cancelada'];

export const RoiCalculatorModal: React.FC<RoiCalculatorModalProps> = ({
  isOpen,
  onClose,
  onSaveCampaign,
  editingCampaign,
}) => {
  // Main Campaign State
  const [nomeAcao, setNomeAcao] = useState('');
  const [canal, setCanal] = useState<CanalVendas>('Key Accounts (GKA)');
  const [clientePrincipal, setClientePrincipal] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [status, setStatus] = useState<CampaignStatus>('Planejada');
  const [observacoes, setObservacoes] = useState('');

  // Investments State
  const [rebateDesconto, setRebateDesconto] = useState<number>(20000);
  const [materialPOP, setMaterialPOP] = useState<number>(10000);
  const [midiaTabloide, setMidiaTabloide] = useState<number>(8000);
  const [equipePromotores, setEquipePromotores] = useState<number>(5000);
  const [outrosInvestimentos, setOutrosInvestimentos] = useState<number>(2000);

  // Sales Baseline & Actual State
  const [vendaBaseR$, setVendaBaseR$] = useState<number>(250000);
  const [vendaBaseUnidades, setVendaBaseUnidades] = useState<number>(25000);
  const [margemBasePercentual, setMargemBasePercentual] = useState<number>(35);

  const [vendaRealizadaR$, setVendaRealizadaR$] = useState<number>(480000);
  const [vendaRealizadaUnidades, setVendaRealizadaUnidades] = useState<number>(48000);
  const [margemRealizadaPercentual, setMargemRealizadaPercentual] = useState<number>(32);

  // Customer Mix State
  const [mixClientes, setMixClientes] = useState<CustomerMixItem[]>([
    { id: 'mix-1', clienteOuCanal: 'Loja Principal / Matriz', vendaBaseR$: 150000, vendaAtualR$: 280000 },
    { id: 'mix-2', clienteOuCanal: 'Filiais & Express', vendaBaseR$: 100000, vendaAtualR$: 200000 },
  ]);

  const [isSaving, setIsSaving] = useState(false);

  // Reset or Populate when modal opens
  useEffect(() => {
    if (editingCampaign) {
      setNomeAcao(editingCampaign.nomeAcao || '');
      setCanal(editingCampaign.canal || 'Key Accounts (GKA)');
      setClientePrincipal(editingCampaign.clientePrincipal || '');
      setDataInicio(editingCampaign.dataInicio || '');
      setDataFim(editingCampaign.dataFim || '');
      setStatus(editingCampaign.status || 'Planejada');
      setObservacoes(editingCampaign.observacoes || '');

      const inv = editingCampaign.investimentos || {};
      setRebateDesconto(inv.rebateDesconto || 0);
      setMaterialPOP(inv.materialPOP || 0);
      setMidiaTabloide(inv.midiaTabloide || 0);
      setEquipePromotores(inv.equipePromotores || 0);
      setOutrosInvestimentos(inv.outrosInvestimentos || 0);

      const v = editingCampaign.vendas || {};
      setVendaBaseR$(v.vendaBaseR$ || 0);
      setVendaBaseUnidades(v.vendaBaseUnidades || 0);
      setMargemBasePercentual(v.margemBasePercentual || 35);

      setVendaRealizadaR$(v.vendaRealizadaR$ || 0);
      setVendaRealizadaUnidades(v.vendaRealizadaUnidades || 0);
      setMargemRealizadaPercentual(v.margemRealizadaPercentual || 32);

      setMixClientes(
        editingCampaign.mixClientes && editingCampaign.mixClientes.length > 0
          ? editingCampaign.mixClientes
          : [{ id: 'mix-1', clienteOuCanal: editingCampaign.clientePrincipal || 'Cliente 1', vendaBaseR$: v.vendaBaseR$, vendaAtualR$: v.vendaRealizadaR$ }]
      );
    } else if (isOpen) {
      // Default initial state
      const now = new Date();
      const in15Days = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
      
      setNomeAcao('Campanha de Vendas & Degustação');
      setCanal('Key Accounts (GKA)');
      setClientePrincipal('Grupo Pão de Açúcar');
      setDataInicio(now.toISOString().split('T')[0]);
      setDataFim(in15Days.toISOString().split('T')[0]);
      setStatus('Planejada');
      setObservacoes('Ação de trade marketing para alavancagem de volume e conquista de espaço em gôndola.');

      setRebateDesconto(25000);
      setMaterialPOP(12000);
      setMidiaTabloide(8000);
      setEquipePromotores(6000);
      setOutrosInvestimentos(2000);

      setVendaBaseR$(200000);
      setVendaBaseUnidades(20000);
      setMargemBasePercentual(35);

      setVendaRealizadaR$(420000);
      setVendaRealizadaUnidades(42000);
      setMargemRealizadaPercentual(32);

      setMixClientes([
        { id: 'mix-1', clienteOuCanal: 'GPA Lojas SP', vendaBaseR$: 120000, vendaAtualR$: 250000 },
        { id: 'mix-2', clienteOuCanal: 'GPA Lojas RJ & Sul', vendaBaseR$: 80000, vendaAtualR$: 170000 },
      ]);
    }
  }, [editingCampaign, isOpen]);

  if (!isOpen) return null;

  // Live Construction of Campaign Object for instant calculations
  const tempCampaign: TradeCampaign = {
    id: editingCampaign ? editingCampaign.id : `camp-${Date.now()}`,
    nomeAcao: nomeAcao || 'Nova Ação',
    canal,
    clientePrincipal: clientePrincipal || 'Geral',
    dataInicio,
    dataFim,
    status,
    investimentos: {
      rebateDesconto: Number(rebateDesconto) || 0,
      materialPOP: Number(materialPOP) || 0,
      midiaTabloide: Number(midiaTabloide) || 0,
      equipePromotores: Number(equipePromotores) || 0,
      outrosInvestimentos: Number(outrosInvestimentos) || 0,
    },
    vendas: {
      vendaBaseR$: Number(vendaBaseR$) || 0,
      vendaBaseUnidades: Number(vendaBaseUnidades) || 0,
      margemBasePercentual: Number(margemBasePercentual) || 0,
      vendaRealizadaR$: Number(vendaRealizadaR$) || 0,
      vendaRealizadaUnidades: Number(vendaRealizadaUnidades) || 0,
      margemRealizadaPercentual: Number(margemRealizadaPercentual) || 0,
    },
    mixClientes: mixClientes.map((item) => ({
      ...item,
      vendaBaseR$: Number(item.vendaBaseR$) || 0,
      vendaAtualR$: Number(item.vendaAtualR$) || 0,
    })),
    observacoes,
    criadoEm: editingCampaign ? editingCampaign.criadoEm : new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };

  const liveMetrics = calculateCampaignMetrics(tempCampaign);

  // Customer Mix Handlers
  const handleAddMixItem = () => {
    setMixClientes([
      ...mixClientes,
      {
        id: `mix-${Date.now()}`,
        clienteOuCanal: `Cliente / Canal ${mixClientes.length + 1}`,
        vendaBaseR$: 0,
        vendaAtualR$: 0,
      },
    ]);
  };

  const handleUpdateMixItem = (id: string, field: keyof CustomerMixItem, value: any) => {
    setMixClientes(
      mixClientes.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveMixItem = (id: string) => {
    setMixClientes(mixClientes.filter((item) => item.id !== id));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveCampaign(tempCampaign);
      onClose();
    } catch (err) {
      console.error('Erro ao salvar ação:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-5xl my-auto shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">
                {editingCampaign ? 'Editar Ação de Trade Marketing' : 'Simulador & Calculadora de ROI'}
              </h2>
              <p className="text-xs text-slate-400">
                Ajuste os investimentos, venda base e venda estimada para ver os resultados em tempo real.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Live Metric Cards Banner (INSTANT CALCULATIONS) */}
          <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-4 bg-gradient-to-r from-emerald-950/30 via-slate-950 to-slate-950 shadow-inner">
            <div className="flex items-center space-x-2 mb-3">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Resultado da Simulação em Tempo Real
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* ROI Multiplicador */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">ROI (Venda/Invest)</span>
                <span className="text-lg font-black text-emerald-400">
                  {formatMultiplier(liveMetrics.roiMultiplicadorVenda)}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">R$ Venda / R$ 1 Invest</span>
              </div>

              {/* Crescimento % */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Crescimento %</span>
                <span className="text-lg font-black text-slate-100">
                  {formatPercent(liveMetrics.crescimentoPercentual)}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">vs Venda Base</span>
              </div>

              {/* Investimento Total */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Investimento Total</span>
                <span className="text-lg font-black text-amber-400">
                  {formatCurrency(liveMetrics.investimentoTotalR$)}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">Soma das Verbas</span>
              </div>

              {/* Venda Incremental */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Venda Incremental</span>
                <span className="text-lg font-black text-cyan-400">
                  {formatCurrency(liveMetrics.vendaIncrementalR$)}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">Receita Adicional</span>
              </div>

              {/* Margem Incremental % */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Margem Incremental %</span>
                <span className="text-lg font-black text-violet-400">
                  {formatPercent(liveMetrics.margemIncrementalPercentual)}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">Lucro $ / Incremental $</span>
              </div>

              {/* ROI Financ. Líquido % */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">ROI Financ. %</span>
                <span className={`text-lg font-black ${liveMetrics.roiFinanceiroPercentual >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {formatPercent(liveMetrics.roiFinanceiroPercentual)}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">Lucro Líquido %</span>
              </div>
            </div>
          </div>

          {/* Section 1: Basic Campaign Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-800 pb-2">
              <Tag className="w-4 h-4 text-emerald-400" />
              <span>1. Identificação da Ação de Trade Marketing</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome da Campanha / Ação *</label>
                <input
                  type="text"
                  required
                  value={nomeAcao}
                  onChange={(e) => setNomeAcao(e.target.value)}
                  placeholder="Ex: Festival de Verão Top Accounts"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Canal de Vendas *</label>
                <select
                  value={canal}
                  onChange={(e) => setCanal(e.target.value as CanalVendas)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  {CANAIS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Cliente / Rede Principal *</label>
                <input
                  type="text"
                  required
                  value={clientePrincipal}
                  onChange={(e) => setClientePrincipal(e.target.value)}
                  placeholder="Ex: Grupo Carrefour / Atacadão"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Data Início</label>
                <input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Data Fim</label>
                <input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Status da Ação</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CampaignStatus)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Investments Breakdown */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span>2. Decomposição do Investimento de Trade (Verbas R$)</span>
              </h3>
              <span className="text-xs font-bold text-amber-400">
                Total: {formatCurrency(liveMetrics.investimentoTotalR$)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                <label className="block text-xs font-medium text-slate-300 mb-1">Rebate / Desconto Nota</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={rebateDesconto}
                  onChange={(e) => setRebateDesconto(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Acordo comercial % / R$</span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                <label className="block text-xs font-medium text-slate-300 mb-1">Material POP / Display</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={materialPOP}
                  onChange={(e) => setMaterialPOP(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Ponto extra, ilha, topo</span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                <label className="block text-xs font-medium text-slate-300 mb-1">Encarte & Mídia</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={midiaTabloide}
                  onChange={(e) => setMidiaTabloide(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Jornal de ofertas, digital</span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                <label className="block text-xs font-medium text-slate-300 mb-1">Promotores & Degustação</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={equipePromotores}
                  onChange={(e) => setEquipePromotores(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Equipe de loja & ação</span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                <label className="block text-xs font-medium text-slate-300 mb-1">Outras Verbas</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={outrosInvestimentos}
                  onChange={(e) => setOutrosInvestimentos(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Outros custos indiretos</span>
              </div>
            </div>
          </div>

          {/* Section 3: Baseline vs Executed Sales */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-800 pb-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>3. Comparativo de Vendas: Base Histórica vs Executado na Ação</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Baseline Column */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Venda Baseline (Sem Ação)</span>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">Histórico esperada</span>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Faturamento Base (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={vendaBaseR$}
                    onChange={(e) => setVendaBaseR$(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Volume Base (Unid.)</label>
                    <input
                      type="number"
                      min="0"
                      value={vendaBaseUnidades}
                      onChange={(e) => setVendaBaseUnidades(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Margem Base (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={margemBasePercentual}
                      onChange={(e) => setMargemBasePercentual(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* Executed Column */}
              <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-3">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Venda Executada / Realizada</span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">Com ação de trade</span>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Faturamento Realizado (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={vendaRealizadaR$}
                    onChange={(e) => setVendaRealizadaR$(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-emerald-300 font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Volume Realizado (Unid.)</label>
                    <input
                      type="number"
                      min="0"
                      value={vendaRealizadaUnidades}
                      onChange={(e) => setVendaRealizadaUnidades(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Margem Ação (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={margemRealizadaPercentual}
                      onChange={(e) => setMargemRealizadaPercentual(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Section 4: Customer Mix Breakdown */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                <PieChart className="w-4 h-4 text-violet-400" />
                <span>4. Detalhamento & Variação do Mix de Clientes / Lojas</span>
              </h3>
              <button
                type="button"
                onClick={handleAddMixItem}
                className="flex items-center space-x-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-md transition-all"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>Adicionar Cliente/Canal</span>
              </button>
            </div>

            <div className="space-y-2">
              {mixClientes.map((item, index) => {
                const totalBase = mixClientes.reduce((acc, i) => acc + (Number(i.vendaBaseR$) || 0), 0);
                const totalAtual = mixClientes.reduce((acc, i) => acc + (Number(i.vendaAtualR$) || 0), 0);
                const shareBase = totalBase > 0 ? ((Number(item.vendaBaseR$) || 0) / totalBase) * 100 : 0;
                const shareAtual = totalAtual > 0 ? ((Number(item.vendaAtualR$) || 0) / totalAtual) * 100 : 0;
                const varPp = shareAtual - shareBase;

                return (
                  <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 items-center text-xs">
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={item.clienteOuCanal}
                        onChange={(e) => handleUpdateMixItem(item.id, 'clienteOuCanal', e.target.value)}
                        placeholder="Nome da loja ou subcanal"
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <div className="flex items-center space-x-1">
                        <span className="text-slate-400 text-[10px]">Base R$:</span>
                        <input
                          type="number"
                          min="0"
                          value={item.vendaBaseR$}
                          onChange={(e) => handleUpdateMixItem(item.id, 'vendaBaseR$', Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <div className="flex items-center space-x-1">
                        <span className="text-slate-400 text-[10px]">Atual R$:</span>
                        <input
                          type="number"
                          min="0"
                          value={item.vendaAtualR$}
                          onChange={(e) => handleUpdateMixItem(item.id, 'vendaAtualR$', Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-emerald-300 font-semibold"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between space-x-1">
                      <div className="text-[11px] font-mono">
                        <span className="text-slate-400">{shareAtual.toFixed(1)}%</span>
                        <span className={`ml-1 font-bold ${varPp >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          ({varPp >= 0 ? '+' : ''}{varPp.toFixed(1)}pp)
                        </span>
                      </div>
                      {mixClientes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMixItem(item.id)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 5: Observations */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Observações & Anotações de Trade</label>
            <textarea
              rows={2}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Descreva particularidades do acordo, posição de loja, fotos de ponto extra ou justificativa de ROI..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Modal Footer */}
          <div className="border-t border-slate-800 pt-4 flex items-center justify-between sticky bottom-0 bg-slate-900/95 py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center space-x-2 px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Salvando...' : editingCampaign ? 'Salvar Alterações' : 'Registrar Ação no Sistema'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
