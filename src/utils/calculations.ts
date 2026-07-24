import { 
  TradeCampaign, 
  CampaignMetrics, 
  CustomerMixItem, 
  CustomerMixSummary 
} from '../types';

/**
 * Calcula todas as métricas financeiras e de performance de uma ação individual de trade marketing
 */
export function calculateCampaignMetrics(campaign: TradeCampaign): CampaignMetrics {
  const { investimentos, vendas } = campaign;

  // 1. Investimento Total
  const investimentoTotalR$ = 
    (investimentos.rebateDesconto || 0) +
    (investimentos.materialPOP || 0) +
    (investimentos.midiaTabloide || 0) +
    (investimentos.equipePromotores || 0) +
    (investimentos.outrosInvestimentos || 0);

  // 2. Venda Incremental
  const vendaBaseR$ = vendas.vendaBaseR$ || 0;
  const vendaRealizadaR$ = vendas.vendaRealizadaR$ || 0;
  const vendaIncrementalR$ = vendaRealizadaR$ - vendaBaseR$;

  const vendaBaseUnidades = vendas.vendaBaseUnidades || 0;
  const vendaRealizadaUnidades = vendas.vendaRealizadaUnidades || 0;
  const vendaIncrementalUnidades = vendaRealizadaUnidades - vendaBaseUnidades;

  // 3. Crescimento %
  const crescimentoPercentual = vendaBaseR$ > 0 
    ? ((vendaRealizadaR$ - vendaBaseR$) / vendaBaseR$) * 100 
    : 0;

  // 4. Lucros / Margens
  const margemBasePct = vendas.margemBasePercentual || 0;
  const margemRealizadaPct = vendas.margemRealizadaPercentual || 0;

  const lucroBaseR$ = vendaBaseR$ * (margemBasePct / 100);
  const lucroRealizadoR$ = vendaRealizadaR$ * (margemRealizadaPct / 100);
  const lucroIncrementalR$ = lucroRealizadoR$ - lucroBaseR$;

  // 5. Margem Incremental %
  // Representa a margem de lucro gerada especificamente sobre a venda incremental
  const margemIncrementalPercentual = vendaIncrementalR$ > 0 
    ? (lucroIncrementalR$ / vendaIncrementalR$) * 100 
    : 0;

  // 6. ROIs
  // Multiplicador de Venda: R$ de Venda Incremental por R$ 1 investido
  const roiMultiplicadorVenda = investimentoTotalR$ > 0 
    ? vendaIncrementalR$ / investimentoTotalR$ 
    : 0;

  // Lucro gerado por R$ 1 investido
  const roiLucroPorInvestimento = investimentoTotalR$ > 0 
    ? lucroIncrementalR$ / investimentoTotalR$ 
    : 0;

  // ROI Financeiro Líquido (%): ((Lucro Incremental - Investimento) / Investimento) * 100
  const roiFinanceiroPercentual = investimentoTotalR$ > 0 
    ? ((lucroIncrementalR$ - investimentoTotalR$) / investimentoTotalR$) * 100 
    : 0;

  return {
    investimentoTotalR$,
    vendaIncrementalR$,
    vendaIncrementalUnidades,
    crescimentoPercentual,
    lucroBaseR$,
    lucroRealizadoR$,
    lucroIncrementalR$,
    margemIncrementalPercentual,
    roiMultiplicadorVenda,
    roiLucroPorInvestimento,
    roiFinanceiroPercentual,
  };
}

/**
 * Calcula o mix de clientes para uma campanha específica
 */
export function calculateCustomerMix(items: CustomerMixItem[]): CustomerMixItem[] {
  const totalBase = items.reduce((acc, item) => acc + (item.vendaBaseR$ || 0), 0);
  const totalAtual = items.reduce((acc, item) => acc + (item.vendaAtualR$ || 0), 0);

  return items.map((item) => {
    const vendaBase = item.vendaBaseR$ || 0;
    const vendaAtual = item.vendaAtualR$ || 0;
    
    const shareBasePercentual = totalBase > 0 ? (vendaBase / totalBase) * 100 : 0;
    const shareAtualPercentual = totalAtual > 0 ? (vendaAtual / totalAtual) * 100 : 0;
    const variacaoPp = shareAtualPercentual - shareBasePercentual;
    const vendaIncrementalR$ = vendaAtual - vendaBase;

    return {
      ...item,
      shareBasePercentual,
      shareAtualPercentual,
      variacaoPp,
      vendaIncrementalR$,
    };
  });
}

/**
 * Agrega e consolida o mix de clientes de MÚLTIPLAS campanhas
 */
export function aggregateCustomerMixSummaries(campaigns: TradeCampaign[]): CustomerMixSummary[] {
  const customerMap: Record<string, { vendaBase: number; vendaAtual: number }> = {};

  campaigns.forEach((campaign) => {
    if (campaign.mixClientes && campaign.mixClientes.length > 0) {
      campaign.mixClientes.forEach((item) => {
        const key = item.clienteOuCanal.trim();
        if (!customerMap[key]) {
          customerMap[key] = { vendaBase: 0, vendaAtual: 0 };
        }
        customerMap[key].vendaBase += item.vendaBaseR$ || 0;
        customerMap[key].vendaAtual += item.vendaAtualR$ || 0;
      });
    } else {
      // Se não houver detalhamento individual, usa o cliente principal da campanha
      const key = campaign.clientePrincipal || campaign.canal;
      if (!customerMap[key]) {
        customerMap[key] = { vendaBase: 0, vendaAtual: 0 };
      }
      customerMap[key].vendaBase += campaign.vendas.vendaBaseR$ || 0;
      customerMap[key].vendaAtual += campaign.vendas.vendaRealizadaR$ || 0;
    }
  });

  const totalBaseGeral = Object.values(customerMap).reduce((acc, c) => acc + c.vendaBase, 0);
  const totalAtualGeral = Object.values(customerMap).reduce((acc, c) => acc + c.vendaAtual, 0);
  const totalIncrementalGeral = totalAtualGeral - totalBaseGeral;

  return Object.entries(customerMap).map(([clienteOuCanal, data]) => {
    const shareBasePercentual = totalBaseGeral > 0 ? (data.vendaBase / totalBaseGeral) * 100 : 0;
    const shareAtualPercentual = totalAtualGeral > 0 ? (data.vendaAtual / totalAtualGeral) * 100 : 0;
    const variacaoPp = shareAtualPercentual - shareBasePercentual;
    const vendaIncrementalR$ = data.vendaAtual - data.vendaBase;
    const participacaoIncrementalPercentual = totalIncrementalGeral > 0 
      ? (vendaIncrementalR$ / totalIncrementalGeral) * 100 
      : 0;

    return {
      clienteOuCanal,
      vendaBaseTotalR$: data.vendaBase,
      vendaAtualTotalR$: data.vendaAtual,
      shareBasePercentual,
      shareAtualPercentual,
      variacaoPp,
      vendaIncrementalR$,
      participacaoIncrementalPercentual,
    };
  }).sort((a, b) => b.vendaAtualTotalR$ - a.vendaAtualTotalR$);
}

/**
 * Calcula indicadores globais consolidados do portfólio de campanhas
 */
export function calculateConsolidatedMetrics(campaigns: TradeCampaign[]) {
  if (campaigns.length === 0) {
    return {
      totalInvestimento: 0,
      totalVendaBase: 0,
      totalVendaRealizada: 0,
      totalVendaIncremental: 0,
      crescimentoMedioPercentual: 0,
      totalLucroBase: 0,
      totalLucroRealizado: 0,
      totalLucroIncremental: 0,
      margemIncrementalMediaPercentual: 0,
      roiMultiplicadorVendaConsolidado: 0,
      roiLucroPorInvestimentoConsolidado: 0,
      roiFinanceiroPercentualConsolidado: 0,
      totalAcoes: 0,
      acoesComRoiPositivo: 0,
    };
  }

  let totalInvestimento = 0;
  let totalVendaBase = 0;
  let totalVendaRealizada = 0;
  let totalLucroBase = 0;
  let totalLucroRealizado = 0;
  let acoesComRoiPositivo = 0;

  campaigns.forEach((c) => {
    const metrics = calculateCampaignMetrics(c);
    totalInvestimento += metrics.investimentoTotalR$;
    totalVendaBase += c.vendas.vendaBaseR$ || 0;
    totalVendaRealizada += c.vendas.vendaRealizadaR$ || 0;
    totalLucroBase += metrics.lucroBaseR$;
    totalLucroRealizado += metrics.lucroRealizadoR$;

    if (metrics.roiFinanceiroPercentual > 0) {
      acoesComRoiPositivo++;
    }
  });

  const totalVendaIncremental = totalVendaRealizada - totalVendaBase;
  const totalLucroIncremental = totalLucroRealizado - totalLucroBase;

  const crescimentoMedioPercentual = totalVendaBase > 0 
    ? ((totalVendaRealizada - totalVendaBase) / totalVendaBase) * 100 
    : 0;

  const margemIncrementalMediaPercentual = totalVendaIncremental > 0 
    ? (totalLucroIncremental / totalVendaIncremental) * 100 
    : 0;

  const roiMultiplicadorVendaConsolidado = totalInvestimento > 0 
    ? totalVendaIncremental / totalInvestimento 
    : 0;

  const roiLucroPorInvestimentoConsolidado = totalInvestimento > 0 
    ? totalLucroIncremental / totalInvestimento 
    : 0;

  const roiFinanceiroPercentualConsolidado = totalInvestimento > 0 
    ? ((totalLucroIncremental - totalInvestimento) / totalInvestimento) * 100 
    : 0;

  return {
    totalInvestimento,
    totalVendaBase,
    totalVendaRealizada,
    totalVendaIncremental,
    crescimentoMedioPercentual,
    totalLucroBase,
    totalLucroRealizado,
    totalLucroIncremental,
    margemIncrementalMediaPercentual,
    roiMultiplicadorVendaConsolidado,
    roiLucroPorInvestimentoConsolidado,
    roiFinanceiroPercentualConsolidado,
    totalAcoes: campaigns.length,
    acoesComRoiPositivo,
  };
}

/**
 * Formata valores para Moeda Brasileira (R$)
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formata valores para Percentual (ex: 24.5%)
 */
export function formatPercent(value: number, decimals: number = 1): string {
  if (isNaN(value) || !isFinite(value)) return '0.0%';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(decimals)}%`;
}

/**
 * Formata multiplicadores (ex: 4.2x)
 */
export function formatMultiplier(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.00x';
  return `${value.toFixed(2)}x`;
}
