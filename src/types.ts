export type CampaignStatus = 'Planejada' | 'Em Execução' | 'Concluída' | 'Cancelada';

export type CanalVendas = 
  | 'Key Accounts (GKA)' 
  | 'Atacado & Cash & Carry' 
  | 'Varejo Regional' 
  | 'E-commerce & Marketplace' 
  | 'Farmácias & Drogaria' 
  | 'Distribuidor / Pequeno Varejo';

export interface CampaignInvestment {
  rebateDesconto: number;      // Rebate / Desconto Comercial em nota (R$)
  materialPOP: number;         // Enxoval, display, ponta de gôndola, ilha (R$)
  midiaTabloide: number;       // Encarte, jornal de ofertas, tabloide (R$)
  equipePromotores: number;   // Promotores, contratação temporária, degustação (R$)
  outrosInvestimentos: number; // Outras verbas de trade marketing (R$)
}

export interface CampaignSales {
  vendaBaseR$: number;            // Venda baseline / histórica esperada (R$)
  vendaBaseUnidades: number;      // Volume baseline (unidades)
  margemBasePercentual: number;   // Margem bruta baseline (%)

  vendaRealizadaR$: number;          // Venda total executada no período (R$)
  vendaRealizadaUnidades: number;    // Volume total executado (unidades)
  margemRealizadaPercentual: number; // Margem bruta executada na ação (%)
}

export interface CustomerMixItem {
  id: string;
  clienteOuCanal: string;      // Nome do cliente ou subcanal (ex: "Carrefour", "Atacadão", "Assaí")
  vendaBaseR$: number;         // Venda base do cliente
  vendaAtualR$: number;        // Venda atual/realizada do cliente
  shareBasePercentual?: number; // Calculado
  shareAtualPercentual?: number;// Calculado
  variacaoPp?: number;          // Variacao em pontos percentuais (shareAtual - shareBase)
  vendaIncrementalR$?: number;  // Venda incremental do cliente
}

export interface TradeCampaign {
  id: string;
  nomeAcao: string;               // Nome da campanha/ação de trade
  canal: CanalVendas;             // Canal de vendas
  clientePrincipal: string;       // Cliente foco (ex: "Grupo Pão de Açúcar", "Assaí", "Todos")
  dataInicio: string;             // Data de início (YYYY-MM-DD)
  dataFim: string;                // Data de término (YYYY-MM-DD)
  status: CampaignStatus;         // Status da campanha
  
  investimentos: CampaignInvestment;
  vendas: CampaignSales;
  mixClientes: CustomerMixItem[];  // Detalhamento do mix de clientes/lojas nesta ação
  
  observacoes?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CampaignMetrics {
  investimentoTotalR$: number;          // Total investido em trade marketing
  
  vendaIncrementalR$: number;           // Venda incremental em reais (Venda Realizada - Venda Base)
  vendaIncrementalUnidades: number;     // Volume incremental
  crescimentoPercentual: number;        // Crescimento em % ((Venda Realizada / Venda Base) - 1) * 100
  
  lucroBaseR$: number;                  // Margem $ na base
  lucroRealizadoR$: number;             // Margem $ na ação
  lucroIncrementalR$: number;           // Lucro incremental em reais
  margemIncrementalPercentual: number;  // Margem incremental em % (Lucro Incremental / Venda Incremental)
  
  roiMultiplicadorVenda: number;        // Venda incremental R$ por R$ investido (ex: 4.5 = R$ 4,50 de venda para cada R$ 1,00 de investimento)
  roiLucroPorInvestimento: number;      // Lucro incremental R$ por R$ investido (ex: 1.2 = R$ 1,20 de lucro para cada R$ 1,00 investido)
  roiFinanceiroPercentual: number;      // ROI % ((Lucro Incremental - Investimento) / Investimento) * 100
}

export interface CustomerMixSummary {
  clienteOuCanal: string;
  vendaBaseTotalR$: number;
  vendaAtualTotalR$: number;
  shareBasePercentual: number;
  shareAtualPercentual: number;
  variacaoPp: number;
  vendaIncrementalR$: number;
  participacaoIncrementalPercentual: number;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  tableName: string;
  isConnected: boolean;
  lastSyncedAt?: string | null;
}
