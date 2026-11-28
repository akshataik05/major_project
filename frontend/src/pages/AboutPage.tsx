import React from 'react';
import {
  Layers,
  Terminal,
  BookOpenCheck,
  Database,
  ShieldCheck
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const literatureTable = [
    {
      study: "Dynamic Market Risk and Portfolio Choice – Indian Stock Market (2023)",
      focus: "Sectoral market risk",
      contribution: "Analysed 10 Indian sectoral indices under volatility regimes and market-stress conditions (IIM-Bangalore).",
      limitation: "Focuses on dynamic portfolio choice; does not provide a crisis-specific labeled benchmark dataset."
    },
    {
      study: "Sector-Wise Portfolio Risk Assessment – NIFTY 50 Stocks (2025)",
      focus: "Sector-level portfolio risk",
      contribution: "Evaluated sectors using VaR, CVaR and Maximum Drawdown, demonstrating significant cross-sector risk variance.",
      limitation: "Does not build a standardized sector × stress-event risk-label matrix."
    },
    {
      study: "Prediction-based Mean-VaR Portfolio Optimization (2023)",
      focus: "ML + portfolio risk",
      contribution: "Combined ML models (Random Forest, XGBoost) with Mean-VaR optimization using Indian market data (ScienceDirect).",
      limitation: "Focuses on portfolio selection rather than crisis-period drawdown risk labeling."
    },
    {
      study: "Financial Risk Identification using Random Forest (2025/26)",
      focus: "ML risk classification",
      contribution: "Demonstrated Random Forest for low/medium/high risk classification on nonlinear financial data (Springer).",
      limitation: "Targeted corporate balance sheet risk rather than sectoral market drawdowns."
    },
    {
      study: "Guru & Das (2021)",
      focus: "COVID-19 & sectoral volatility",
      contribution: "Studied volatility spillovers across 10 major BSE indices during COVID-19 pandemic shock.",
      limitation: "Focuses exclusively on volatility spillovers, not portfolio drawdown metrics or risk labels."
    }
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
          <Layers className="w-4 h-4" />
          <span>Benchmark Scope &amp; Literature Context</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
          Platform Architecture &amp; Related Literature
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Overview of the NiftyStress-44 benchmark framework, empirical literature positioning, and local reproducibility commands.
        </p>
      </div>

      {/* Benchmark Overview Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-semibold uppercase tracking-wider">
            Benchmark Specification
          </span>
          <span className="text-xs text-slate-500">NSE Sectoral Equity Universe (2019–2024)</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
          Analysis of Portfolio Risk Across NIFTY Sectors During Macroeconomic Stress Events
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          NiftyStress-44 evaluates sector-level portfolio downside behavior (Maximum Drawdown, Historical 95% VaR, 90-day Baseline Sharpe Change, and Recovery Days) across 11 equal-weighted NSE sectors during four validated macroeconomic shocks (COVID-19 Crash, Russia-Ukraine Shock, RBI Rate Hike Cycle, and US Fed Tightening), paired with a Late-2023 Calm-Market Low-Risk reference window.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-2.5">
            <Database className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-slate-900">11 Sectors × 4 Shocks</div>
              <div className="text-slate-600 mt-0.5">44 crisis records across 49 large-cap NSE constituent stocks</div>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-slate-900">Calm Control Benchmark</div>
              <div className="text-slate-600 mt-0.5">11 real Late-2023 expansion records showing Low Risk (MDD ≥ -5%)</div>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-2.5">
            <Layers className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-slate-900">Leak-Free ML Evaluation</div>
              <div className="text-slate-600 mt-0.5">Random Forest evaluated with Stratified 3-Fold CV &amp; LOCO</div>
            </div>
          </div>
        </div>
      </div>

      {/* Literature Review Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <BookOpenCheck className="w-4 h-4 text-blue-700" />
            <span>Comparative Literature Matrix</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Positioning NiftyStress-44 relative to prior Indian market risk and machine learning studies.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 w-48">Prior Study</th>
                <th className="py-3 px-4 w-36">Focus</th>
                <th className="py-3 px-6">Key Contribution</th>
                <th className="py-3 px-6">Identified Limitation &amp; Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {literatureTable.map((lit, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900 leading-snug">{lit.study}</td>
                  <td className="py-3.5 px-4 text-blue-700 font-medium">{lit.focus}</td>
                  <td className="py-3.5 px-6 text-slate-700 leading-relaxed">{lit.contribution}</td>
                  <td className="py-3.5 px-6 text-slate-600 leading-relaxed">{lit.limitation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reproducibility Quick-Start */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-blue-700" />
          <span>Pipeline &amp; Server Reproducibility Commands</span>
        </h3>
        <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1.5 overflow-x-auto">
          <div className="text-slate-400"># 1. Run the end-to-end reproducible pipeline</div>
          <div>python src/pipeline.py</div>
          <div className="text-slate-400 pt-1"># 2. Train and evaluate the leak-free Random Forest baseline</div>
          <div>python src/models/baseline_rf.py</div>
          <div className="text-slate-400 pt-1"># 3. Run automated financial, data, and model test suite</div>
          <div>python -m pytest tests/ -v</div>
          <div className="text-slate-400 pt-1"># 4. Start the FastAPI backend + dashboard</div>
          <div>python -m uvicorn src.api.main:app --port 8000 --reload</div>
        </div>
      </div>
    </div>
  );
};
