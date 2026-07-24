import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { TradeCampaign, SupabaseConfig } from '../types';

const STORAGE_CONFIG_KEY = 'trade_marketing_supabase_config';
const STORAGE_CAMPAIGNS_KEY = 'trade_marketing_local_campaigns';

export const DEFAULT_SUPABASE_CONFIG: SupabaseConfig = {
  url: '',
  anonKey: '',
  tableName: 'trade_campaigns',
  isConnected: false,
  lastSyncedAt: null,
};

let supabaseInstance: SupabaseClient | null = null;

export function getSavedSupabaseConfig(): SupabaseConfig {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SUPABASE_CONFIG, ...parsed };
    }
  } catch (e) {
    console.error('Erro ao ler configuração do Supabase:', e);
  }
  return DEFAULT_SUPABASE_CONFIG;
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  try {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    // Reseta o cliente para forçar reconexão
    supabaseInstance = null;
  } catch (e) {
    console.error('Erro ao salvar configuração do Supabase:', e);
  }
}

export function getSupabaseClient(config?: SupabaseConfig): SupabaseClient | null {
  const currentConfig = config || getSavedSupabaseConfig();
  
  if (!currentConfig.url || !currentConfig.anonKey) {
    return null;
  }

  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(currentConfig.url, currentConfig.anonKey, {
        auth: { persistSession: false }
      });
    } catch (e) {
      console.error('Erro ao instanciar SupabaseClient:', e);
      return null;
    }
  }

  return supabaseInstance;
}

/**
 * Testa a conexão com o Supabase e verifica se a tabela existe
 */
export async function testSupabaseConnection(config: SupabaseConfig): Promise<{ success: boolean; message: string }> {
  if (!config.url || !config.anonKey) {
    return { success: false, message: 'URL e Chave Anônima (anon key) do Supabase são obrigatórias.' };
  }

  try {
    const client = createClient(config.url, config.anonKey, {
      auth: { persistSession: false }
    });
    // Tenta selecionar 1 registro
    const { data, error } = await client
      .from(config.tableName || 'trade_campaigns')
      .select('id')
      .limit(1);

    if (error) {
      if (error.code === 'PGRST301' || error.message?.includes('relation') || error.message?.includes('does not exist')) {
        return {
          success: false,
          message: `Conexão bem-sucedida com o Supabase, mas a tabela "${config.tableName}" ainda não foi criada. Copie o script SQL abaixo para criar a tabela!`,
        };
      }
      return {
        success: false,
        message: `Erro do Supabase (${error.code || 'API'}): ${error.message}`,
      };
    }

    return {
      success: true,
      message: `Conexão com o Supabase estabelecida com sucesso! Tabela "${config.tableName}" pronta.`,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Erro ao conectar: ${err.message || 'Verifique a URL e a Anon Key fornecidas.'}`,
    };
  }
}

/**
 * Busca campanhas do Supabase ou cai para localStorage
 */
export async function fetchCampaigns(config: SupabaseConfig): Promise<TradeCampaign[]> {
  const client = getSupabaseClient(config);

  if (client && config.isConnected) {
    try {
      const { data, error } = await client
        .from(config.tableName || 'trade_campaigns')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        // Mapeia registros do Supabase
        const mapped: TradeCampaign[] = data.map((item: any) => {
          if (item.data_json) {
            // Se foi salvo no formato JSON completo
            return typeof item.data_json === 'string' ? JSON.parse(item.data_json) : item.data_json;
          }
          return {
            id: item.id,
            nomeAcao: item.nome_acao || item.nomeAcao,
            canal: item.canal,
            clientePrincipal: item.cliente_principal || item.clientePrincipal,
            dataInicio: item.data_inicio || item.dataInicio,
            dataFim: item.data_fim || item.dataFim,
            status: item.status,
            investimentos: item.investimentos || {},
            vendas: item.vendas || {},
            mixClientes: item.mix_clientes || item.mixClientes || [],
            observacoes: item.observacoes,
            criadoEm: item.created_at || item.criadoEm || new Date().toISOString(),
            atualizadoEm: item.updated_at || item.atualizadoEm || new Date().toISOString(),
          };
        });

        // Atualiza backup local
        saveLocalCampaigns(mapped);
        return mapped;
      }
    } catch (err) {
      console.warn('Falha ao buscar do Supabase, carregando local:', err);
    }
  }

  // Fallback para LocalStorage
  return getLocalCampaigns();
}

/**
 * Salva ou atualiza uma campanha no Supabase (ou local)
 */
export async function saveCampaign(campaign: TradeCampaign, config: SupabaseConfig): Promise<boolean> {
  const client = getSupabaseClient(config);

  // Sempre salva localmente primeiro para garantir responsividade instantânea
  const localList = getLocalCampaigns();
  const existingIdx = localList.findIndex((c) => c.id === campaign.id);
  if (existingIdx >= 0) {
    localList[existingIdx] = campaign;
  } else {
    localList.unshift(campaign);
  }
  saveLocalCampaigns(localList);

  if (client && config.isConnected) {
    try {
      const payload = {
        id: campaign.id,
        nome_acao: campaign.nomeAcao,
        canal: campaign.canal,
        cliente_principal: campaign.clientePrincipal,
        data_inicio: campaign.dataInicio,
        data_fim: campaign.dataFim,
        status: campaign.status,
        investimentos: campaign.investimentos,
        vendas: campaign.vendas,
        mix_clientes: campaign.mixClientes,
        observacoes: campaign.observacoes,
        data_json: campaign,
        updated_at: new Date().toISOString(),
      };

      const { error } = await client
        .from(config.tableName || 'trade_campaigns')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.error('Erro ao upsert no Supabase:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Erro ao conectar com Supabase:', err);
      return false;
    }
  }

  return true;
}

/**
 * Exclui uma campanha
 */
export async function deleteCampaign(id: string, config: SupabaseConfig): Promise<boolean> {
  const localList = getLocalCampaigns().filter((c) => c.id !== id);
  saveLocalCampaigns(localList);

  const client = getSupabaseClient(config);
  if (client && config.isConnected) {
    try {
      const { error } = await client
        .from(config.tableName || 'trade_campaigns')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao deletar no Supabase:', error);
        return false;
      }
    } catch (err) {
      console.error('Erro ao deletar no Supabase:', err);
      return false;
    }
  }

  return true;
}

/**
 * Manipulação de LocalStorage
 */
export function getLocalCampaigns(): TradeCampaign[] {
  try {
    const raw = localStorage.getItem(STORAGE_CAMPAIGNS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Erro ao ler campanhas do localStorage:', e);
  }
  return [];
}

export function saveLocalCampaigns(campaigns: TradeCampaign[]): void {
  try {
    localStorage.setItem(STORAGE_CAMPAIGNS_KEY, JSON.stringify(campaigns));
  } catch (e) {
    console.error('Erro ao salvar campanhas no localStorage:', e);
  }
}

/**
 * Gera o DDL SQL para o usuário criar a tabela no Supabase SQL Editor
 */
export function generateSupabaseSqlScript(tableName: string = 'trade_campaigns'): string {
  return `-- Script para criar a tabela de Ações de Trade Marketing no Supabase
-- Execute este script no SQL Editor do seu projeto Supabase:

CREATE TABLE IF NOT EXISTS public.${tableName} (
  id TEXT PRIMARY KEY,
  nome_acao TEXT NOT NULL,
  canal TEXT NOT NULL,
  cliente_principal TEXT,
  data_inicio DATE,
  data_fim DATE,
  status TEXT DEFAULT 'Planejada',
  investimentos JSONB,
  vendas JSONB,
  mix_clientes JSONB,
  observacoes TEXT,
  data_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS (Row Level Security) e permitir acesso para chave anônima/autenticada
ALTER TABLE public.${tableName} ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir leitura anonima" ON public.${tableName}
  FOR SELECT USING (true);

CREATE POLICY "Permitir insercao e atualizacao anonima" ON public.${tableName}
  FOR ALL USING (true) WITH CHECK (true);
`;
}
