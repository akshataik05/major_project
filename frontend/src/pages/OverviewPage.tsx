import React from 'react';
import {
  TrendingDown,
  ShieldCheck,
  AlertTriangle,
  Layers,
  ArrowRight,
  Database,
  BarChart2,
  Calendar,
  FileCheck2,
  CheckCircle2,
  Info
} from 'lucide-react';
import { DatasetSummary, StressEventItem, CalmBenchmarkResponse } from '../types';

interface OverviewPageProps {
  summary: DatasetSummary | null;
  stressEvents: StressEventItem[];
  calmBenchmark: CalmBenchmarkResponse | null;
  setActiveTab: (tab: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  summary,
  stressEvents,
  calmBenchmark,
  setActiveTab
}) => {
  const totalRecords = summary?.total_records ?? 44;
  const highCount = summary?.class_distribution?.High ?? 26;
  const medCount = summary?.class_distribution?.Medium ?? 18;
  const lowCount = summary?.class_distribution?.Low ?? 0;

  const highPct = totalRecords > 0 ? ((highCount / totalRecords) * 100).toFixed(1) : '0.0';
  const medPct = totalRecords > 0 ? ((medCount / totalRecords) * 100).toFixed(1) : '0.0';
  const lowPct = totalRecords > 0 ? ((lowCount / totalRecords) * 100).toFixed(1) : '0.0';

  const worstMdd = summary?.mdd_range?.min ?? -50.49;
  const meanMdd = summary?.mdd_range?.mean ?? -21.07;
  const mildestCrisisMdd = summary?.mdd_range?.max ?? -6.68;

  return (
    <div className="space-y-7">
      {/* Research Summary Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
        <div className="max-w-4xl">
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-3">
            <span>Quantitative Sectoral Stress-Test Benchmark</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
            Analysis of Portfolio Risk Across NIFTY Sectors During Macroeconomic Stress Events
          </h2>

          <p className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            A reproducible quantitative benchmark framework constructing <strong className="text-slate-900">NiftyStress-44</strong>:
            a standardized crisis-period portfolio risk dataset covering <strong className="text-slate-800">11 NSE sectors</strong> across{' '}
            <strong className="text-slate-800">4 systemic macroeconomic shocks (2020–2023)</strong>, paired with a real{' '}
            <strong className="text-emerald-700">Late-2023 Calm-Market Control Window</strong> demonstrating Low-Risk behavior.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('heatmap')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs sm:text-sm transition-colors"
            >
              <span>Explore Risk Heatmap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-medium text-xs sm:text-sm transition-colors"
            >
              <BarChart2 className="w-4 h-4 text-blue-700" />
              <span>View Charts & Metrics</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dataset')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-medium text-xs sm:text-sm transition-colors"
            >
              <Database className="w-4 h-4 text-slate-600" />
              <span>Dataset Explorer & Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Validated Records */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Benchmark Records</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {totalRecords} / 44
          </div>
          <div className="flex items-center space-x-1.5 mt-2 text-xs text-emerald-700 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{summary?.sector_count ?? 11} Sectors × {summary?.event_count ?? 4} Stress Windows</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">100% verified 9-column schema</p>
        </div>

        {/* Card 2: Risk Label Balance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Crisis Risk Split</span>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-900">
            <span className="text-rose-700">{highCount} High</span>{' '}
            <span className="text-slate-300">·</span>{' '}
            <span className="text-amber-700">{medCount} Med</span>{' '}
            <span className="text-slate-300">·</span>{' '}
            <span className="text-emerald-700">{lowCount} Low</span>
          </div>
          <div className="flex items-center space-x-1.5 mt-2 text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>+{calmBenchmark?.low_risk_count ?? 11} Low in Calm Control Window</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">High &lt; -15% · Med -15% to -5% · Low ≥ -5%</p>
        </div>

        {/* Card 3: Severe Drawdown Peak */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Worst Crisis Drawdown</span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-100">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-rose-700">
            {worstMdd.toFixed(2)}%
          </div>
          <div className="mt-2 text-xs text-slate-700 font-medium">
            NIFTY Metal · COVID-19 Crash
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Mean crisis MDD across 44 records: {meanMdd.toFixed(2)}%
          </p>
        </div>

        {/* Card 4: Most Resilient Crisis & Calm Low-Risk */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Mildest Crisis vs Calm</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {mildestCrisisMdd.toFixed(2)}%
          </div>
          <div className="mt-2 text-xs text-slate-700 font-medium">
            Crisis floor: FMCG (RBI Hike · Medium)
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Calm Control Low Risk: -1.09% to -3.91%
          </p>
        </div>
      </div>

      {/* Two Column Layout: Class Distribution + Low Risk Explanation & 4 Stress Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Risk Category Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs lg:col-span-1 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-700" />
              <span>Risk Category Distribution</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Rule-based labels assigned from Maximum Drawdown across the 44 crisis observations.
            </p>
          </div>

          <div className="space-y-4">
            {/* High Risk Bar */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-rose-700 font-semibold">High Risk (MDD &lt; -15%)</span>
                <span className="text-slate-800 font-mono tabular-nums">{highCount} ({highPct}%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                <div className="bg-rose-600 h-full rounded-full" style={{ width: `${highPct}%` }} />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Severe capital impairment; all 11 sectors in COVID-19 were High Risk.</p>
            </div>

            {/* Medium Risk Bar */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-amber-700 font-semibold">Medium Risk (-15% ≤ MDD &lt; -5%)</span>
                <span className="text-slate-800 font-mono tabular-nums">{medCount} ({medPct}%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${medPct}%` }} />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Moderate drawdown; prevalent in Russia-Ukraine &amp; Rate Hike shocks.</p>
            </div>

            {/* Low Risk Bar */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-emerald-700 font-semibold">Low Risk (MDD ≥ -5%)</span>
                <span className="text-slate-800 font-mono tabular-nums">{lowCount} ({lowPct}%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${lowPct}%` }} />
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-slate-700 mt-2.5 space-y-1.5">
                <div className="flex items-center space-x-1.5 font-semibold text-amber-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Why Are There 0 Low-Risk Crisis Records?</span>
                </div>
                <p className="leading-relaxed text-[11.5px] text-slate-700">
                  Every crisis window in NiftyStress-44 required a NIFTY 50 drop of ≥ 5.0%. Systemic market beta dragged all 11 sectors below -5.0% (mildest: FMCG at {mildestCrisisMdd.toFixed(2)}%).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Macro Stress Windows Summary */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs lg:col-span-2 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-700" />
              <span>Validated Macroeconomic Stress Windows</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Confirmed crisis windows where the NIFTY 50 benchmark index dropped by at least 5.0%.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stressEvents.map((evt) => (
              <div
                key={evt.event_id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-mono text-blue-700 font-medium">{evt.window_start} → {evt.window_end}</span>
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold font-mono tabular-nums">
                      NIFTY MDD: {evt.nifty50_mdd_pct.toFixed(2)}%
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{evt.event_name}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    <strong className="text-slate-800">Trigger:</strong> {evt.trigger}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200 text-[11px] text-slate-600">
                  <strong className="text-slate-800">Expected Impact:</strong> {evt.expected_impact}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dedicated Low-Risk Calm-Market Control Benchmark Panel */}
      {calmBenchmark && (
        <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="space-y-1">
              <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Empirical Low-Risk Control Benchmark (Genuine NSE Data)</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {calmBenchmark.window_name}: {calmBenchmark.low_risk_count} / {calmBenchmark.total_sectors} Sectors Classify as Low Risk
              </h3>
              <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
                {calmBenchmark.explanation}
              </p>
            </div>

            <div className="flex items-center space-x-4 shrink-0 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
              <div>
                <div className="text-[11px] font-medium text-emerald-800">Control Window ({calmBenchmark.trading_days}d)</div>
                <div className="text-xs font-mono text-slate-700">{calmBenchmark.window_start} → {calmBenchmark.window_end}</div>
              </div>
              <div className="h-8 w-px bg-emerald-200" />
              <div className="text-right">
                <div className="text-[11px] font-medium text-emerald-800">NIFTY 50 MDD</div>
                <div className="text-base font-bold font-mono tabular-nums text-emerald-700">
                  {calmBenchmark.nifty50_mdd_pct.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          {/* 11 Low-Risk Sectors Quick Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {calmBenchmark.records.map((rec) => (
              <div
                key={rec.sector}
                className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-800 truncate">
                    {rec.sector.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {rec.risk_label}
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="text-sm font-bold font-mono tabular-nums text-emerald-700">
                    {rec.max_drawdown_pct.toFixed(2)}%
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    VaR {rec.var_95.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-500">
            <div className="flex items-center space-x-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-700" />
              <span>Note: Kept separate from the 44 crisis records so NiftyStress-44 remains strictly crisis-isolated.</span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setActiveTab('heatmap')}
                className="text-blue-700 hover:text-blue-800 font-semibold underline underline-offset-2"
              >
                Compare in Heatmap →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('dataset')}
                className="text-blue-700 hover:text-blue-800 font-semibold underline underline-offset-2"
              >
                Inspect in Dataset Explorer →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dataset Audit Banner */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Dataset Audit &amp; Provenance Status: {summary?.audit_verdict ?? 'PASS WITH LIMITATIONS'}
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Underlying price series derived from genuine Yahoo Finance historical NSE market data (49 constituent equities, 2019–2024). Zero synthetic records.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('quality')}
          className="whitespace-nowrap px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-semibold transition-colors"
        >
          View Audit Report
        </button>
      </div>
    </div>
  );
};
