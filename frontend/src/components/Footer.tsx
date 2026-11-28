import React from 'react';
import { ShieldCheck, Activity, Database } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-slate-600 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-900 font-semibold">
              <Activity className="w-4 h-4 text-blue-700" />
              <span>NiftyStress-44 Risk Analytics</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Sector-level portfolio drawdown, tail-risk (VaR 95%), Sharpe ratio degradation, and recovery analysis across major Indian macroeconomic stress regimes.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-900 font-semibold">
              <Database className="w-4 h-4 text-blue-700" />
              <span>Market Coverage &amp; Provenance</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              11 Equal-Weighted NIFTY Sector Portfolios · 49 NSE Constituent Equities · Daily Adjusted Returns (2019–2024) · Zero Synthetic Observations.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-slate-900 font-semibold">Evaluation Standards</h4>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Rule-Based MDD Labeling &amp; Leak-Free ML</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              Includes a verified Late-2023 Calm-Market control window alongside the 4 systemic crisis windows for full High / Medium / Low risk comparison.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-500 text-[11px]">
          <div>
            NiftyStress-44 · Analysis of Portfolio Risk Across NIFTY Sectors During Macroeconomic Stress Events
          </div>
          <div>
            Historical Market Data via NSE / Yahoo Finance
          </div>
        </div>
      </div>
    </footer>
  );
};
