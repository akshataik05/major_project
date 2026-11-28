import React, { useState } from 'react';
import { Grid3X3, Info, ShieldCheck } from 'lucide-react';
import { RiskMatrixResponse, MatrixCell, CalmBenchmarkResponse } from '../types';
import { CellDetailModal } from '../components/CellDetailModal';

interface HeatmapPageProps {
  matrixData: RiskMatrixResponse | null;
  calmBenchmark: CalmBenchmarkResponse | null;
}

export const HeatmapPage: React.FC<HeatmapPageProps> = ({ matrixData, calmBenchmark }) => {
  const [selectedCell, setSelectedCell] = useState<{
    sector: string;
    stress_event: string;
    risk_label: string;
    max_drawdown_pct: number;
    var_95: number;
    sharpe_drop: number;
    recovery_days: number | null;
    recovery_days_extended?: number | null;
    isCalmControl?: boolean;
  } | null>(null);

  const [metricView, setMetricView] = useState<'label' | 'mdd' | 'var' | 'sharpe'>('label');
  const [labelFilter, setLabelFilter] = useState<'ALL' | 'High' | 'Medium' | 'Low'>('ALL');
  const [showCalmControl, setShowCalmControl] = useState<boolean>(true);

  if (!matrixData) {
    return (
      <div className="py-20 text-center text-slate-500 text-sm">
        Loading 11×4 Risk Matrix...
      </div>
    );
  }

  const { sectors, events, matrix, label_distribution } = matrixData;

  const calmBySector = new Map(
    (calmBenchmark?.records ?? []).map((r) => [r.sector, r])
  );

  const handleCellClick = (
    sector: string,
    eventName: string,
    cell: MatrixCell | null,
    isCalmControl = false
  ) => {
    if (!cell) return;
    setSelectedCell({
      sector,
      stress_event: eventName,
      risk_label: cell.risk_label,
      max_drawdown_pct: cell.max_drawdown_pct,
      var_95: cell.var_95,
      sharpe_drop: cell.sharpe_drop,
      recovery_days: cell.recovery_days,
      recovery_days_extended: cell.recovery_days_extended,
      isCalmControl
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
            <Grid3X3 className="w-4 h-4" />
            <span>Official Deliverable · 11×4 Crisis Matrix (+ Calm Control)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
            Sector Risk Heatmap Matrix
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Interactive risk grid evaluating {sectors.length} NIFTY sectors across the 4 crisis events alongside the Late-2023 Calm-Market Low-Risk control window. Click any cell to inspect details.
          </p>
        </div>

        {/* Metric Display Toggle */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div className="flex items-center space-x-1 p-1 rounded-xl bg-white border border-slate-200 shadow-xs">
            {(
              [
                { id: 'label', label: 'Risk Labels' },
                { id: 'mdd', label: 'Max Drawdown (%)' },
                { id: 'var', label: 'VaR 95%' },
                { id: 'sharpe', label: 'Sharpe Change' }
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setMetricView(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  metricView === btn.id
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowCalmControl((prev) => !prev)}
            className={`inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              showCalmControl
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{showCalmControl ? 'Showing Calm Low-Risk Control' : 'Show Calm Low-Risk Control'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Legend & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200 shadow-xs text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-600 font-semibold mr-1">Filter by Risk Class:</span>

          <button
            type="button"
            onClick={() => setLabelFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg border font-medium transition-colors ${
              labelFilter === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All ({label_distribution.High + label_distribution.Medium + (showCalmControl ? (calmBenchmark?.low_risk_count ?? 0) : 0)})
          </button>

          <button
            type="button"
            onClick={() => setLabelFilter(labelFilter === 'High' ? 'ALL' : 'High')}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border font-medium transition-colors ${
              labelFilter === 'High'
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${labelFilter === 'High' ? 'bg-white' : 'bg-rose-600'}`} />
            <span>High (MDD &lt; -15%) [{label_distribution.High}]</span>
          </button>

          <button
            type="button"
            onClick={() => setLabelFilter(labelFilter === 'Medium' ? 'ALL' : 'Medium')}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border font-medium transition-colors ${
              labelFilter === 'Medium'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${labelFilter === 'Medium' ? 'bg-white' : 'bg-amber-500'}`} />
            <span>Medium (-15% ≤ MDD &lt; -5%) [{label_distribution.Medium}]</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = labelFilter === 'Low' ? 'ALL' : 'Low';
              setLabelFilter(next);
              if (next === 'Low') setShowCalmControl(true);
            }}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border font-medium transition-colors ${
              labelFilter === 'Low'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${labelFilter === 'Low' ? 'bg-white' : 'bg-emerald-600'}`} />
            <span>
              Low (MDD ≥ -5%) [{label_distribution.Low} Crisis · {calmBenchmark?.low_risk_count ?? 11} Calm]
            </span>
          </button>
        </div>

        <div className="text-slate-500">
          Click any cell to inspect peak, trough, VaR &amp; recovery
        </div>
      </div>

      {labelFilter === 'Low' && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start space-x-2">
          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>
            <strong>Low Risk Highlighted:</strong> All 4 systemic stress events contain <strong>0 Low-Risk records</strong> because NIFTY 50 dropped ≥ 5% in each crisis. The rightmost <strong>Calm Control</strong> column (Late-2023, NIFTY 50 MDD {calmBenchmark?.nifty50_mdd_pct.toFixed(2)}%) displays genuine Low-Risk sector behavior across all 11 sectors.
          </span>
        </div>
      )}

      {/* Interactive Heatmap Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3.5 px-5 text-left text-xs font-bold text-slate-700 uppercase tracking-wider w-48 sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                  Sector Portfolio
                </th>
                {events.map((e) => (
                  <th
                    key={e}
                    className="py-3.5 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wider border-r border-slate-200 last:border-r-0 min-w-[165px]"
                  >
                    <div>{e}</div>
                    <div className="text-[10px] font-normal text-slate-500 normal-case mt-0.5">
                      Validated Stress Window
                    </div>
                  </th>
                ))}
                {showCalmControl && calmBenchmark && (
                  <th className="py-3.5 px-4 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider bg-emerald-50/70 border-l-2 border-emerald-300 min-w-[175px]">
                    <div>Calm Control (2023)</div>
                    <div className="text-[10px] font-medium text-emerald-700 normal-case mt-0.5">
                      Non-Crisis · NIFTY {calmBenchmark.nifty50_mdd_pct.toFixed(2)}%
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {matrix.map((row) => {
                const calmRec = calmBySector.get(row.sector);
                const calmCell: MatrixCell | null = calmRec
                  ? {
                      risk_label: calmRec.risk_label,
                      max_drawdown_pct: calmRec.max_drawdown_pct,
                      var_95: calmRec.var_95,
                      sharpe_drop: calmRec.sharpe_drop,
                      recovery_days: calmRec.recovery_days,
                      recovery_days_extended: calmRec.recovery_days_extended
                    }
                  : null;

                return (
                  <tr key={row.sector} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-5 font-semibold text-slate-900 text-xs sticky left-0 bg-white z-10 border-r border-slate-200 whitespace-nowrap">
                      {row.sector.replace(/_/g, ' ')}
                    </td>
                    {events.map((e) => {
                      const cell = row[e] as MatrixCell | null;
                      if (!cell) {
                        return (
                          <td key={e} className="py-3 px-4 text-center text-xs text-slate-400 border-r border-slate-200">
                            —
                          </td>
                        );
                      }

                      const isDimmed = labelFilter !== 'ALL' && cell.risk_label !== labelFilter;
                      const isHigh = cell.risk_label === 'High';
                      const isMed = cell.risk_label === 'Medium';

                      return (
                        <td
                          key={e}
                          onClick={() => handleCellClick(row.sector, e, cell, false)}
                          className={`py-2 px-3 text-center border-r border-slate-200 cursor-pointer transition-opacity ${
                            isDimmed ? 'opacity-25' : 'opacity-100'
                          }`}
                        >
                          <div
                            className={`p-2.5 rounded-xl border transition-colors ${
                              isHigh
                                ? 'bg-rose-50/80 border-rose-200 hover:border-rose-400 hover:bg-rose-50'
                                : isMed
                                ? 'bg-amber-50/80 border-amber-200 hover:border-amber-400 hover:bg-amber-50'
                                : 'bg-emerald-50/80 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50'
                            }`}
                          >
                            {metricView === 'label' && (
                              <div>
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                    isHigh
                                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                                      : isMed
                                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  }`}
                                >
                                  {cell.risk_label}
                                </span>
                                <div className="text-[11px] text-slate-600 mt-1 font-mono tabular-nums font-medium">
                                  MDD: {cell.max_drawdown_pct.toFixed(2)}%
                                </div>
                              </div>
                            )}

                            {metricView === 'mdd' && (
                              <div>
                                <div className={`text-sm font-bold font-mono tabular-nums ${isHigh ? 'text-rose-700' : 'text-amber-700'}`}>
                                  {cell.max_drawdown_pct.toFixed(2)}%
                                </div>
                                <div className="text-[10px] text-slate-600 mt-0.5">
                                  {cell.risk_label} Risk
                                </div>
                              </div>
                            )}

                            {metricView === 'var' && (
                              <div>
                                <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                                  {cell.var_95.toFixed(2)}%
                                </div>
                                <div className="text-[10px] text-slate-600 mt-0.5">
                                  Daily VaR 95%
                                </div>
                              </div>
                            )}

                            {metricView === 'sharpe' && (
                              <div>
                                <div
                                  className={`text-sm font-bold font-mono tabular-nums ${
                                    cell.sharpe_drop < 0 ? 'text-rose-700' : 'text-emerald-700'
                                  }`}
                                >
                                  {cell.sharpe_drop > 0 ? `+${cell.sharpe_drop.toFixed(2)}` : cell.sharpe_drop.toFixed(2)}
                                </div>
                                <div className="text-[10px] text-slate-600 mt-0.5">
                                  ΔSharpe
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}

                    {showCalmControl && calmBenchmark && calmCell && (
                      <td
                        onClick={() =>
                          handleCellClick(row.sector, calmBenchmark.window_name, calmCell, true)
                        }
                        className={`py-2 px-3 text-center border-l-2 border-emerald-200 bg-emerald-50/20 cursor-pointer transition-opacity ${
                          labelFilter !== 'ALL' && calmCell.risk_label !== labelFilter ? 'opacity-25' : 'opacity-100'
                        }`}
                      >
                        <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 hover:border-emerald-400 transition-colors">
                          {metricView === 'label' && (
                            <div>
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-emerald-100 text-emerald-800 border-emerald-300">
                                {calmCell.risk_label}
                              </span>
                              <div className="text-[11px] text-slate-700 mt-1 font-mono tabular-nums font-medium">
                                MDD: {calmCell.max_drawdown_pct.toFixed(2)}%
                              </div>
                            </div>
                          )}
                          {metricView === 'mdd' && (
                            <div>
                              <div className="text-sm font-bold font-mono tabular-nums text-emerald-700">
                                {calmCell.max_drawdown_pct.toFixed(2)}%
                              </div>
                              <div className="text-[10px] text-emerald-800 mt-0.5">Low Risk</div>
                            </div>
                          )}
                          {metricView === 'var' && (
                            <div>
                              <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                                {calmCell.var_95.toFixed(2)}%
                              </div>
                              <div className="text-[10px] text-slate-600 mt-0.5">Daily VaR 95%</div>
                            </div>
                          )}
                          {metricView === 'sharpe' && (
                            <div>
                              <div className="text-sm font-bold font-mono tabular-nums text-emerald-700">
                                {calmCell.sharpe_drop > 0 ? `+${calmCell.sharpe_drop.toFixed(2)}` : calmCell.sharpe_drop.toFixed(2)}
                              </div>
                              <div className="text-[10px] text-slate-600 mt-0.5">ΔSharpe</div>
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cell Detail Inspection Modal */}
      <CellDetailModal
        isOpen={selectedCell !== null}
        onClose={() => setSelectedCell(null)}
        data={selectedCell}
      />
    </div>
  );
};
