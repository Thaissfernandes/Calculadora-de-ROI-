import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  Edit3, 
  Copy, 
  Trash2, 
  Zap, 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  MoreHorizontal,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Tag
} from 'lucide-react';
import { TradeCampaign, CanalVendas, CampaignStatus } from '../types';
import { calculateCampaignMetrics, formatCurrency, formatPercent, formatMultiplier } from '../utils/calculations';

interface CampaignsTableProps {
  campaigns: TradeCampaign[];
  onEditCampaign: (campaign: TradeCampaign) => void;
  onDuplicateCampaign: (campaign: TradeCampaign) => void;
  onDeleteCampaign: (id: string) => void;
  onNewCampaign: () => void;
}

export const CampaignsTable: React.FC<CampaignsTableProps> = ({
  campaigns,
  onEditCampaign,
  onDuplicateCampaign,
  onDeleteCampaign,
  onNewCampaign,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCanal, setSelectedCanal] = useState<string>('Todos');
  const [selectedStatus, setSelectedStatus] = useState<string>('Todos');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Filtered List
  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch = 
      c.nomeAcao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.clientePrincipal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.canal.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCanal = selectedCanal === 'Todos' || c.canal === selectedCanal;
    const matchesStatus = selectedStatus === 'Todos' || c.status === selectedStatus;

    return matchesSearch && matchesCanal && matchesStatus;
  });

  const toggleExpand = (id: string) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  const getStatusBadge = (status: CampaignStatus) => {
    switch (status) {
      case 'Concluída':
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            <CheckCircle className="w-3 h-3" />
            <span>Concluída</span>
          </span>
        );
      case 'Em Execução':
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3" />
            <span>Em Execução</span>
          </span>
        );
      case 'Planejada':
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">
            <Tag className="w-3 h-3" />
            <span>Planejada</span>
          </span>
        );
      case 'Cancelada':
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3" />
            <span>Cancelada</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Search & Filters Controls */}
      <div className="bg-[#0f172a] border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs shadow-xl">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por ação, cliente ou canal..."
            className="w-full bg-[#020617] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-500"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center space-x-1.5 w-full md:w-auto">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCanal}
              onChange={(e) => setSelectedCanal(e.target.value)}
              className="bg-[#020617] border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 text-xs w-full md:w-auto"
            >
              <option value="Todos">Todos os Canais</option>
              <option value="Key Accounts (GKA)">Key Accounts (GKA)</option>
              <option value="Atacado & Cash & Carry">Atacado & Cash & Carry</option>
              <option value="Varejo Regional">Varejo Regional</option>
              <option value="E-commerce & Marketplace">E-commerce & Marketplace</option>
              <option value="Farmácias & Drogaria">Farmácias & Drogaria</option>
              <option value="Distribuidor / Pequeno Varejo">Distribuidor / Pequeno Varejo</option>
            </select>
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-[#020617] border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 text-xs w-full md:w-auto"
          >
            <option value="Todos">Todos os Status</option>
            <option value="Planejada">Planejada</option>
            <option value="Em Execução">Em Execução</option>
            <option value="Concluída">Concluída</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#020617] text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-widest text-[11px]">
                <th className="p-3">Ação de Trade & Cliente</th>
                <th className="p-3">Canal</th>
                <th className="p-3 text-right">Investimento (R$)</th>
                <th className="p-3 text-right">Venda Incremental</th>
                <th className="p-3 text-right">Crescimento</th>
                <th className="p-3 text-right">Margem Incr.</th>
                <th className="p-3 text-center">ROI Venda</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {filteredCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    <p className="text-sm font-medium">Nenhuma ação encontrada para os filtros selecionados.</p>
                    <button
                      onClick={onNewCampaign}
                      className="mt-3 inline-flex items-center space-x-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg hover:bg-emerald-500/20"
                    >
                      + Cadastrar Nova Ação
                    </button>
                  </td>
                </tr>
              ) : (
                filteredCampaigns.map((c) => {
                  const m = calculateCampaignMetrics(c);
                  const isExpanded = expandedRowId === c.id;

                  return (
                    <React.Fragment key={c.id}>
                      <tr 
                        className={`hover:bg-slate-800/50 transition-colors cursor-pointer ${
                          isExpanded ? 'bg-slate-800/80' : ''
                        }`}
                        onClick={() => toggleExpand(c.id)}
                      >
                        {/* Name & Client */}
                        <td className="p-3">
                          <div className="font-bold text-slate-100 flex items-center space-x-1.5">
                            <span>{c.nomeAcao}</span>
                          </div>
                          <div className="text-[11px] text-emerald-400 font-medium mt-0.5">
                            {c.clientePrincipal}
                          </div>
                        </td>

                        {/* Channel */}
                        <td className="p-3 text-slate-300">
                          <span className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-[11px]">
                            {c.canal}
                          </span>
                        </td>

                        {/* Investment */}
                        <td className="p-3 text-right font-bold text-amber-400 font-mono">
                          {formatCurrency(m.investimentoTotalR$)}
                        </td>

                        {/* Incremental Sales */}
                        <td className="p-3 text-right font-bold text-cyan-400 font-mono">
                          {formatCurrency(m.vendaIncrementalR$)}
                        </td>

                        {/* Growth % */}
                        <td className="p-3 text-right font-bold font-mono">
                          <span className={m.crescimentoPercentual >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                            {formatPercent(m.crescimentoPercentual)}
                          </span>
                        </td>

                        {/* Incremental Margin % */}
                        <td className="p-3 text-right font-bold text-violet-300 font-mono">
                          {formatPercent(m.margemIncrementalPercentual)}
                        </td>

                        {/* ROI Multiplier */}
                        <td className="p-3 text-center font-black">
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                            {formatMultiplier(m.roiMultiplicadorVenda)}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="p-3 text-center">
                          {getStatusBadge(c.status)}
                        </td>

                        {/* Action buttons */}
                        <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => onEditCampaign(c)}
                              title="Editar Ação"
                              className="p-1.5 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-all"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDuplicateCampaign(c)}
                              title="Duplicar Ação"
                              className="p-1.5 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-all"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteCampaign(c.id)}
                              title="Excluir Ação"
                              className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => toggleExpand(c.id)}
                              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                            >
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Drawer Details */}
                      {isExpanded && (
                        <tr className="bg-slate-950/90 text-xs border-b border-slate-800">
                          <td colSpan={9} className="p-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              
                              {/* Investments Breakdown */}
                              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                                <span className="font-bold text-amber-400 flex items-center space-x-1 text-[11px] uppercase tracking-wider">
                                  <DollarSign className="w-3.5 h-3.5" />
                                  <span>Investimento de Trade</span>
                                </span>
                                <div className="space-y-1 text-slate-300">
                                  <div className="flex justify-between">
                                    <span>Rebate / Desconto Nota:</span>
                                    <span className="font-mono text-slate-100">{formatCurrency(c.investimentos.rebateDesconto || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Material POP / Display:</span>
                                    <span className="font-mono text-slate-100">{formatCurrency(c.investimentos.materialPOP || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Encarte & Mídia:</span>
                                    <span className="font-mono text-slate-100">{formatCurrency(c.investimentos.midiaTabloide || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Promotores / Degustação:</span>
                                    <span className="font-mono text-slate-100">{formatCurrency(c.investimentos.equipePromotores || 0)}</span>
                                  </div>
                                  <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-amber-400">
                                    <span>Total Investido:</span>
                                    <span className="font-mono">{formatCurrency(m.investimentoTotalR$)}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Sales Financials */}
                              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                                <span className="font-bold text-cyan-400 flex items-center space-x-1 text-[11px] uppercase tracking-wider">
                                  <TrendingUp className="w-3.5 h-3.5" />
                                  <span>Desempenho de Vendas</span>
                                </span>
                                <div className="space-y-1 text-slate-300">
                                  <div className="flex justify-between">
                                    <span>Venda Base (Sem Ação):</span>
                                    <span className="font-mono">{formatCurrency(c.vendas.vendaBaseR$)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Venda Executada:</span>
                                    <span className="font-mono text-emerald-400 font-bold">{formatCurrency(c.vendas.vendaRealizadaR$)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Lucro Base $:</span>
                                    <span className="font-mono">{formatCurrency(m.lucroBaseR$)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Lucro Realizado $:</span>
                                    <span className="font-mono text-emerald-400 font-bold">{formatCurrency(m.lucroRealizadoR$)}</span>
                                  </div>
                                  <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-violet-300">
                                    <span>Lucro Incremental $:</span>
                                    <span className="font-mono">{formatCurrency(m.lucroIncrementalR$)}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Customer Mix Details */}
                              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                                <span className="font-bold text-violet-400 flex items-center space-x-1 text-[11px] uppercase tracking-wider">
                                  <PieChart className="w-3.5 h-3.5" />
                                  <span>Mix de Clientes ({c.mixClientes?.length || 0})</span>
                                </span>
                                <div className="space-y-1">
                                  {c.mixClientes && c.mixClientes.length > 0 ? (
                                    c.mixClientes.map((item) => (
                                      <div key={item.id} className="flex justify-between text-slate-300 text-[11px]">
                                        <span className="truncate max-w-[140px]">{item.clienteOuCanal}:</span>
                                        <span className="font-mono font-semibold text-slate-100">{formatCurrency(item.vendaAtualR$)}</span>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-slate-500 italic text-[11px]">Sem sub-detalhamento de mix.</p>
                                  )}
                                </div>
                                {c.observacoes && (
                                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 italic">
                                    "{c.observacoes}"
                                  </div>
                                )}
                              </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
