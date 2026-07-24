import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { KPIOverview } from './components/KPIOverview';
import { RoiCalculatorModal } from './components/RoiCalculatorModal';
import { CampaignsTable } from './components/CampaignsTable';
import { CustomerMixSection } from './components/CustomerMixSection';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { SupabaseSettingsModal } from './components/SupabaseSettingsModal';
import { ExportImportModal } from './components/ExportImportModal';

import { TradeCampaign, SupabaseConfig } from './types';
import { INITIAL_CAMPAIGN_SAMPLES } from './data/mockData';
import { 
  getSavedSupabaseConfig, 
  fetchCampaigns, 
  saveCampaign, 
  deleteCampaign,
  getLocalCampaigns,
  saveLocalCampaigns
} from './services/supabaseService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'campaigns' | 'simulator' | 'mix' | 'charts'>('dashboard');
  
  // Supabase & Campaigns State
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(getSavedSupabaseConfig());
  const [campaigns, setCampaigns] = useState<TradeCampaign[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals State
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<TradeCampaign | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Initial Load
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const data = await fetchCampaigns(supabaseConfig);
        if (data && data.length > 0) {
          setCampaigns(data);
        } else {
          // Carrega dados iniciais de exemplo se estiver vazio
          saveLocalCampaigns(INITIAL_CAMPAIGN_SAMPLES);
          setCampaigns(INITIAL_CAMPAIGN_SAMPLES);
        }
      } catch (err) {
        console.error('Erro ao carregar campanhas:', err);
        setCampaigns(INITIAL_CAMPAIGN_SAMPLES);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  // Handlers
  const handleOpenNewCampaign = () => {
    setEditingCampaign(null);
    setIsCalculatorOpen(true);
  };

  const handleEditCampaign = (campaign: TradeCampaign) => {
    setEditingCampaign(campaign);
    setIsCalculatorOpen(true);
  };

  const handleDuplicateCampaign = async (campaign: TradeCampaign) => {
    const duplicated: TradeCampaign = {
      ...campaign,
      id: `camp-${Date.now()}`,
      nomeAcao: `${campaign.nomeAcao} (Cópia)`,
      status: 'Planejada',
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
    };

    await saveCampaign(duplicated, supabaseConfig);
    const updatedList = [duplicated, ...campaigns];
    setCampaigns(updatedList);
  };

  const handleDeleteCampaign = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta ação de trade marketing?')) {
      await deleteCampaign(id, supabaseConfig);
      setCampaigns(campaigns.filter((c) => c.id !== id));
    }
  };

  const handleSaveCampaign = async (saved: TradeCampaign) => {
    await saveCampaign(saved, supabaseConfig);
    
    const existingIdx = campaigns.findIndex((c) => c.id === saved.id);
    if (existingIdx >= 0) {
      const updated = [...campaigns];
      updated[existingIdx] = saved;
      setCampaigns(updated);
    } else {
      setCampaigns([saved, ...campaigns]);
    }
  };

  const handleImportCampaigns = async (importedList: TradeCampaign[]) => {
    saveLocalCampaigns(importedList);
    setCampaigns(importedList);
    for (const c of importedList) {
      await saveCampaign(c, supabaseConfig);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Sticky Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewCampaign={handleOpenNewCampaign}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        supabaseConfig={supabaseConfig}
        totalCampaignsCount={campaigns.length}
      />

      {/* Main Body View */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* View 1: Dashboard / Visão Geral */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fadeIn">
            <KPIOverview campaigns={campaigns} />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-100">
                  Ações de Trade Marketing Recentes
                </h3>
                <button
                  onClick={() => setActiveTab('campaigns')}
                  className="text-xs font-semibold text-emerald-400 hover:underline"
                >
                  Ver todas as {campaigns.length} ações &rarr;
                </button>
              </div>

              <CampaignsTable
                campaigns={campaigns.slice(0, 5)}
                onEditCampaign={handleEditCampaign}
                onDuplicateCampaign={handleDuplicateCampaign}
                onDeleteCampaign={handleDeleteCampaign}
                onNewCampaign={handleOpenNewCampaign}
              />
            </div>
          </div>
        )}

        {/* View 2: Calculator / Simulator */}
        {activeTab === 'simulator' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#0f172a] border border-slate-800 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-lg font-bold text-slate-100">
                  Simulador de Ações & Calculadora de ROI Trade
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ajuste variáveis de investimento, margem baseline e faturamento previsto para simular viabilidade antes de aprovar a verba de trade.
                </p>
              </div>
              <button
                onClick={handleOpenNewCampaign}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-md shadow-indigo-600/30 transition-all"
              >
                + Simular / Criar Nova Ação
              </button>
            </div>

            <KPIOverview campaigns={campaigns} />
          </div>
        )}

        {/* View 3: Campaigns Management Table */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#0f172a] border border-slate-800 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-lg font-bold text-slate-100">
                  Gestão de Campanhas e Ações de Trade Marketing
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Listagem completa de acordos comerciais, investimentos e performance financeira.
                </p>
              </div>
              <button
                onClick={handleOpenNewCampaign}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-md shadow-indigo-600/30 transition-all"
              >
                + Cadastrar Ação
              </button>
            </div>

            <CampaignsTable
              campaigns={campaigns}
              onEditCampaign={handleEditCampaign}
              onDuplicateCampaign={handleDuplicateCampaign}
              onDeleteCampaign={handleDeleteCampaign}
              onNewCampaign={handleOpenNewCampaign}
            />
          </div>
        )}

        {/* View 4: Customer Mix Variation */}
        {activeTab === 'mix' && (
          <div className="space-y-6 animate-fadeIn">
            <CustomerMixSection campaigns={campaigns} />
          </div>
        )}

        {/* View 5: BI Charts */}
        {activeTab === 'charts' && (
          <div className="space-y-6 animate-fadeIn">
            <AnalyticsCharts campaigns={campaigns} />
          </div>
        )}

      </main>

      {/* Modals */}
      <RoiCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => {
          setIsCalculatorOpen(false);
          setEditingCampaign(null);
        }}
        onSaveCampaign={handleSaveCampaign}
        editingCampaign={editingCampaign}
      />

      <SupabaseSettingsModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        config={supabaseConfig}
        onConfigUpdated={(newConfig) => setSupabaseConfig(newConfig)}
      />

      <ExportImportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        campaigns={campaigns}
        onImportCampaigns={handleImportCampaigns}
      />

    </div>
  );
}
