import React from 'react';
import {
  LayoutDashboard,
  Calendar,
  Grid3X3,
  BarChart3,
  Database,
  BrainCircuit,
  ShieldCheck,
  BookOpen,
  Info,
  Activity
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  systemStatus: string;
  totalRecords: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, systemStatus, totalRecords }) => {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'events', label: 'Stress Events', icon: Calendar },
    { id: 'heatmap', label: 'Sector Heatmap', icon: Grid3X3 },
    { id: 'analytics', label: 'Portfolio Analytics', icon: BarChart3 },
    { id: 'dataset', label: 'Dataset Explorer', icon: Database },
    { id: 'models', label: 'Model Laboratory', icon: BrainCircuit },
    { id: 'quality', label: 'Quality & Provenance', icon: ShieldCheck },
    { id: 'methodology', label: 'Methodology', icon: BookOpen },
    { id: 'about', label: 'Platform & Literature', icon: Info },
  ];

  const isOnline = systemStatus.startsWith('Backend Online');

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wide">
                Quantitative Risk Analytics
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                Benchmark: NiftyStress-44
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight mt-0.5">
              Analysis of Portfolio Risk Across NIFTY Sectors During Macroeconomic Stress Events
            </h1>
          </div>
        </div>

        <div className="flex items-center self-end md:self-center shrink-0">
          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-600' : 'bg-rose-600'}`} />
            <span className="text-slate-700 font-medium">{systemStatus}</span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-600 tabular-nums">{totalRecords} Crisis Records</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto no-scrollbar border-t border-slate-100">
        <nav className="flex space-x-1 py-1.5" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-800 border border-blue-200 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-700' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
