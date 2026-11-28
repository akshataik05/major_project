import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Info, Layers, ShieldCheck } from 'lucide-react';
import { StressEventItem, RiskRecord, CalmBenchmarkResponse } from '../types';
import { api } from '../services/api';
import { CellDetailModal } from '../components/CellDetailModal';

interface StressEventsPageProps {
  stressEvents: StressEventItem[];
  calmBenchmark: CalmBenchmarkResponse | null;
}

export const StressEventsPage: React.FC<StressEventsPageProps> = ({ stressEvents, calmBenchmark }) => {
  const [selectedEventId, setSelectedEventId] = useState<string>(
    stressEvents[0]?.event_id || 'covid_2020'
  );
  const [eventRecords, setEventRecords] = useState<RiskRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'High' | 'Medium' | 'Low'>('ALL');
  const [inspectRow, setInspectRow] = useState<RiskRecord | null>(null);

  const isCalmSelected = selectedEventId === 'calm_baseline_2023';
  const selectedEvent = stressEvents.find((e) => e.event_id === selectedEventId) || stressEvents[0];

  useEffect(() => {
    setRiskFilter('ALL');
    if (selectedEventId === 'calm_baseline_2023' && calmBenchmark) {
      const sorted = [...calmBenchmark.records].sort((a, b) => a.max_drawdown_pct - b.max_drawdown_pct);
      setEventRecords(sorted);
      setLoading(false);
      return;
    }
    if (!selectedEvent) return;
    setLoading(true);
    api
      .getRecords({ stress_event: selectedEvent.event_name, sort_by: 'max_drawdown_pct', order: 'asc' })
      .then((data) => {
        setEventRecords(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedEventId, selectedEvent, calmBenchmark]);

  const counts = useMemo(() => {
    return {
      High: eventRecords.filter((r) => r.risk_label === 'High').length,
      Medium: eventRecords.filter((r) => r.risk_label === 'Medium').length,
      Low: eventRecords.filter((r) => r.risk_label === 'Low').length
    };
  }, [eventRecords]);

  const visibleRecords = useMemo(() => {
    if (riskFilter === 'ALL') return eventRecords;
    return eventRecords.filter((r) => r.risk_label === riskFilter);
  }, [eventRecords, riskFilter]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
          <Calendar className="w-4 h-4" />
          <span>Macroeconomic Stress Event Explorer</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
          Macroeconomic Shocks &amp; Calm Control Comparison
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Inspect the 4 systemic crisis windows in Indian markets (2020–2023) alongside the Late-2023 Calm-Market control window to compare High, Medium, and Low risk behavior.
        </p>
      </div>

      {/* Event Selection Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {stressEvents.map((evt) => {
          const isSelected = evt.event_id === selectedEventId;
          return (
            <button
              key={evt.event_id}
              type="button"
              onClick={() => setSelectedEventId(evt.event_id)}
              className={`p-4 rounded-xl text-left transition-colors border ${
                isSelected
                  ? 'bg-blue-50 border-blue-400 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-mono text-blue-700 font-medium">{evt.window_start.substring(0, 7)}</span>
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono tabular-nums text-[10px] font-semibold">
                  {evt.nifty50_mdd_pct.toFixed(1)}%
                </span>
              </div>
              <h3 className={`text-sm font-bold ${isSelected ? 'text-slate-900' : 'text-slate-800'}`}>
                {evt.event_name}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{evt.trigger}</p>
            </button>
          );
        })}

        {calmBenchmark && (
          <button
            type="button"
            onClick={() => setSelectedEventId('calm_baseline_2023')}
            className={`p-4 rounded-xl text-left transition-colors border ${
              isCalmSelected
                ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                : 'bg-white border-emerald-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-mono text-emerald-700 font-medium">2023-10</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-mono tabular-nums text-[10px] font-semibold">
                {calmBenchmark.nifty50_mdd_pct.toFixed(2)}%
              </span>
            </div>
            <h3 className="text-sm font-bold text-emerald-900 flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Calm Control (Low)</span>
            </h3>
            <p className="text-[11px] text-emerald-700 mt-1 line-clamp-1">
              11 / 11 sectors Low Risk
            </p>
          </button>
        )}
      </div>

      {/* Selected Event Deep-Dive Panel */}
      {(selectedEvent || isCalmSelected) && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                  Window: {isCalmSelected ? `${calmBenchmark?.window_start} to ${calmBenchmark?.window_end}` : `${selectedEvent.window_start} to ${selectedEvent.window_end}`}
                </span>
                {isCalmSelected ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                    Non-Crisis Control (&lt; 5% NIFTY 50 Drop)
                  </span>
                ) : (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-medium">
                    NIFTY 50 Crisis Criterion: Passed (≥ 5% Drop)
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">
                {isCalmSelected ? calmBenchmark?.window_name : selectedEvent.event_name}
              </h3>
            </div>

            <div className="text-left md:text-right">
              <div className="text-xs text-slate-500">NIFTY 50 Index MDD</div>
              <div className={`text-xl font-bold font-mono tabular-nums ${isCalmSelected ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isCalmSelected ? calmBenchmark?.nifty50_mdd_pct.toFixed(2) : selectedEvent.nifty50_mdd_pct.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Context Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {isCalmSelected ? 'Regime Context' : 'Macroeconomic Trigger'}
              </div>
              <p className="text-sm text-slate-800 leading-relaxed font-medium">
                {isCalmSelected
                  ? 'Broad post-consolidation equity expansion across NSE sectors with low daily volatility and contained pullbacks.'
                  : selectedEvent.trigger}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {isCalmSelected ? 'Empirical Purpose' : 'Sectoral Transmission Mechanism'}
              </div>
              <p className="text-sm text-slate-800 leading-relaxed font-medium">
                {isCalmSelected
                  ? 'Demonstrates that all 11 sectors naturally classify as Low Risk (MDD ≥ -5%) when systemic market stress is absent.'
                  : selectedEvent.expected_impact}
              </p>
            </div>
          </div>

          {/* Sector Ranking Table + Working Filter */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Layers className="w-4 h-4 text-blue-700" />
                <span>Sector Performance Ranking (Click row to inspect)</span>
              </h4>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {(['ALL', 'High', 'Medium', 'Low'] as const).map((lbl) => {
                  const cnt =
                    lbl === 'ALL'
                      ? eventRecords.length
                      : lbl === 'High'
                      ? counts.High
                      : lbl === 'Medium'
                      ? counts.Medium
                      : counts.Low;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setRiskFilter(lbl)}
                      className={`px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                        riskFilter === lbl
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lbl === 'ALL' ? `All (${cnt})` : `${lbl} (${cnt})`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Rank / Sector</th>
                    <th className="py-3 px-4 text-right">Max Drawdown (MDD)</th>
                    <th className="py-3 px-4 text-right">VaR 95% (Daily)</th>
                    <th className="py-3 px-4 text-right">Sharpe Change</th>
                    <th className="py-3 px-4 text-center">Recovery Days</th>
                    <th className="py-3 px-4 text-center">Risk Label</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">Loading sector metrics...</td>
                    </tr>
                  ) : visibleRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center space-y-2">
                        <p className="text-slate-600">
                          No sectors in <strong>{isCalmSelected ? calmBenchmark?.window_name : selectedEvent.event_name}</strong> have the <strong>{riskFilter} Risk</strong> label.
                        </p>
                        {riskFilter === 'Low' && !isCalmSelected && (
                          <p className="text-[11px] text-slate-500 max-w-lg mx-auto">
                            Because NIFTY 50 fell by ≥ 5% during this crisis, market beta pulled every sector below -5.0%.
                          </p>
                        )}
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setRiskFilter('ALL')}
                            className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium"
                          >
                            Show All 11 Sectors
                          </button>
                          {riskFilter === 'Low' && calmBenchmark && (
                            <button
                              type="button"
                              onClick={() => setSelectedEventId('calm_baseline_2023')}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                            >
                              Switch to Calm Control (11 Low)
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    visibleRecords.map((r, idx) => {
                      const isHigh = r.risk_label === 'High';
                      const isMed = r.risk_label === 'Medium';
                      return (
                        <tr
                          key={r.sector}
                          onClick={() => setInspectRow(r)}
                          className="hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4 font-semibold text-slate-900 flex items-center space-x-2">
                            <span className="w-5 text-slate-400 font-mono text-[11px]">{idx + 1}.</span>
                            <span>{r.sector.replace(/_/g, ' ')}</span>
                          </td>
                          <td className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${
                            isHigh ? 'text-rose-700' : isMed ? 'text-amber-700' : 'text-emerald-700'
                          }`}>
                            {r.max_drawdown_pct.toFixed(2)}%
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                            {r.var_95.toFixed(2)}%
                          </td>
                          <td className={`py-3 px-4 text-right font-mono tabular-nums ${
                            r.sharpe_drop < 0 ? 'text-rose-700' : 'text-emerald-700'
                          }`}>
                            {r.sharpe_drop > 0 ? `+${r.sharpe_drop.toFixed(2)}` : r.sharpe_drop.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-center font-mono tabular-nums text-slate-600">
                            {r.recovery_days !== null ? `${r.recovery_days} d` : <span className="text-slate-400 italic">Censored (NaN)</span>}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              isHigh
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : isMed
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}>
                              {r.risk_label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Econometric Overlap Note */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 space-y-1">
        <div className="flex items-center space-x-1.5 text-blue-800 font-semibold">
          <Info className="w-4 h-4" />
          <span>Macroeconomic Window Concurrency Note</span>
        </div>
        <p className="leading-relaxed">
          The <strong>US Fed Tightening</strong> window (Mar 2022–Dec 2023) overlaps temporally with both the <strong>Russia-Ukraine Shock</strong> (Feb–Apr 2022) and the <strong>RBI Rate Hike Cycle</strong> (May 2022–Feb 2023), reflecting synchronized global central-bank tightening.
        </p>
      </div>

      <CellDetailModal
        isOpen={inspectRow !== null}
        onClose={() => setInspectRow(null)}
        data={
          inspectRow
            ? {
                sector: inspectRow.sector,
                stress_event: inspectRow.stress_event,
                risk_label: inspectRow.risk_label,
                max_drawdown_pct: inspectRow.max_drawdown_pct,
                var_95: inspectRow.var_95,
                sharpe_drop: inspectRow.sharpe_drop,
                recovery_days: inspectRow.recovery_days,
                recovery_days_extended: inspectRow.recovery_days_extended,
                isCalmControl: isCalmSelected
              }
            : null
        }
      />
    </div>
  );
};
