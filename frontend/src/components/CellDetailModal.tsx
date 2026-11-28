import React from 'react';
import { X, TrendingDown, ShieldAlert, Clock, ArrowDownRight, Info, ShieldCheck } from 'lucide-react';

interface CellDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    sector: string;
    stress_event: string;
    risk_label: string;
    max_drawdown_pct: number;
    var_95: number;
    sharpe_drop: number;
    recovery_days: number | null;
    recovery_days_extended?: number | null;
    window_start?: string;
    window_end?: string;
    isCalmControl?: boolean;
  } | null;
}

export const CellDetailModal: React.FC<CellDetailModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  const isHigh = data.risk_label === 'High';
  const isMed = data.risk_label === 'Medium';

  const thresholdText = isHigh
    ? 'MDD < -15.0%'
    : isMed
    ? '-15.0% ≤ MDD < -5.0%'
    : 'MDD ≥ -5.0%';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 p-6 shadow-xl relative bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start space-x-3 mb-5">
          <div className={`p-2.5 rounded-xl border ${
            isHigh ? 'bg-rose-50 border-rose-200 text-rose-700' :
            isMed ? 'bg-amber-50 border-amber-200 text-amber-700' :
            'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}>
            {isHigh || isMed ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                isHigh ? 'bg-rose-50 text-rose-700 border-rose-200' :
                isMed ? 'bg-amber-50 text-amber-800 border-amber-200' :
                'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {data.risk_label} Risk
              </span>
              <span className="text-xs text-slate-500">
                {data.isCalmControl ? 'Non-Crisis Control Inspection' : 'Benchmark Cell Inspection'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-1">
              {data.sector.replace(/_/g, ' ')} Sector
            </h3>
            <p className="text-sm text-blue-700 font-medium">
              {data.stress_event}
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span>Max Drawdown (MDD)</span>
              <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
            </div>
            <div className={`text-lg font-bold font-mono tabular-nums ${
              isHigh ? 'text-rose-700' : isMed ? 'text-amber-700' : 'text-emerald-700'
            }`}>
              {data.max_drawdown_pct.toFixed(2)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Rule: {thresholdText}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span>Value at Risk (95%)</span>
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
              {data.var_95.toFixed(2)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              5th percentile daily return
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span>Sharpe Ratio Change</span>
              <ArrowDownRight className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className={`text-lg font-bold font-mono tabular-nums ${data.sharpe_drop < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
              {data.sharpe_drop > 0 ? `+${data.sharpe_drop.toFixed(2)}` : data.sharpe_drop.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              vs 90-day pre-window baseline
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span>Recovery Days</span>
              <Clock className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
              {data.recovery_days !== null ? `${data.recovery_days} days` : 'Censored (NaN)'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {data.recovery_days_extended ? `Full series: ${data.recovery_days_extended} days` : 'Unrecovered within window'}
            </div>
          </div>
        </div>

        {/* Methodological Context */}
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-slate-700 space-y-1.5">
          <div className="flex items-center space-x-1.5 text-blue-800 font-semibold">
            <Info className="w-4 h-4" />
            <span>Quantitative Methodology Note</span>
          </div>
          <p className="leading-relaxed">
            Risk classification is strictly rule-based from Maximum Drawdown ({data.max_drawdown_pct.toFixed(2)}% → {data.risk_label} Risk).
            {data.isCalmControl && (
              <span className="block mt-1 text-emerald-800">
                • This observation belongs to the <strong>Late-2023 Calm Control Window</strong> (NIFTY 50 MDD -0.79%), demonstrating how Low Risk (MDD ≥ -5%) appears under normal market regimes.
              </span>
            )}
            {data.recovery_days === null && (
              <span className="block mt-1 text-slate-600">
                • <strong>Recovery Days is NaN</strong> per official window-censoring rules because the sector did not regain its pre-trough peak before the window ended. Full-series recovery occurred in {data.recovery_days_extended ?? 'N/A'} trading days.
              </span>
            )}
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
