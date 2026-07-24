import React from 'react';
import { 
  TrendingUp, 
  Calculator, 
  Database, 
  PlusCircle, 
  Download, 
  BarChart3, 
  Layers, 
  PieChart, 
  FileSpreadsheet,
  CheckCircle2
} from 'lucide-react';
import { SupabaseConfig } from '../types';

interface NavbarProps {
  activeTab: 'dashboard' | 'campaigns' | 'simulator' | 'mix' | 'charts';
  setActiveTab: (tab: 'dashboard' | 'campaigns' | 'simulator' | 'mix' | 'charts') => void;
  onOpenNewCampaign: () => void;
  onOpenSupabaseModal: () => void;
  onOpenExportModal: () => void;
  supabaseConfig: SupabaseConfig;
  totalCampaignsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenNewCampaign,
  onOpenSupabaseModal,
  onOpenExportModal,
  supabaseConfig,
  totalCampaignsCount,
}) => {
  return (
    <header className="bg-[#020617] border-b border-slate-800 sticky top-0 z-30 text-white shadow-2xl">
      {/* Top Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand Title */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-500/25">
              T
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg text-slate-100 tracking-tight">
                  TradeForce <span className="text-indigo-400">Analytics</span>
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-300 bg-indigo-900/40 border border-indigo-500/30 px-2 py-0.5 rounded-md">
                  Bento ROI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                ROI, Venda Incremental, Margem & Mix de Clientes
              </p>
            </div>
          </div>

          {/* Action Tools & Supabase Connection Status */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Supabase Status Button */}
            <button
              onClick={onOpenSupabaseModal}
              id="supabase-status-btn"
              className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                supabaseConfig.isConnected
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
              title="Configurar Conexão Supabase"
            >
              <Database className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline text-[11px] uppercase tracking-wider">
                SUPABASE: {supabaseConfig.isConnected ? 'CONECTADO' : 'MODO LOCAL'}
              </span>
              {supabaseConfig.isConnected ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>

            {/* Export Report */}
            <button
              onClick={onOpenExportModal}
              id="export-btn"
              className="flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Exportar PDF</span>
            </button>

            {/* New Action Button */}
            <button
              onClick={onOpenNewCampaign}
              id="new-campaign-btn"
              className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 sm:py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-white stroke-[2.5]" />
              <span>Novo Cálculo</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 border-t border-slate-800/80 py-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('dashboard')}
            id="nav-tab-dashboard"
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Visão Geral Bento</span>
          </button>

          <button
            onClick={() => setActiveTab('simulator')}
            id="nav-tab-simulator"
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'simulator'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Simulador de ROI</span>
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            id="nav-tab-campaigns"
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'campaigns'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Gestão de Campanhas ({totalCampaignsCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('mix')}
            id="nav-tab-mix"
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'mix'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Mix de Clientes</span>
          </button>

          <button
            onClick={() => setActiveTab('charts')}
            id="nav-tab-charts"
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'charts'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Gráficos & BI</span>
          </button>
        </div>
      </div>
    </header>
  );
};

