import React from 'react';
import {
  BookOpen,
  TrendingDown,
  ShieldAlert,
  ArrowDownRight,
  Clock,
  Layers,
  FileText
} from 'lucide-react';

export const MethodologyPage: React.FC = () => {
  const references = [
    {
      authors: "Sharpe, W. F.",
      year: "1994",
      title: "The Sharpe Ratio",
      journal: "The Journal of Portfolio Management, Vol. 21, No. 1, pp. 49–58",
      purpose: "Theoretical foundation for annualizing risk-adjusted returns and calculating the 90-day pre-stress baseline Sharpe drop."
    },
    {
      authors: "Jorion, P.",
      year: "2010",
      title: "Market Risk",
      journal: "Encyclopedia of Quantitative Finance, John Wiley & Sons",
      purpose: "Mathematical framework for historical simulation Value at Risk (VaR 95%) as the 5th empirical percentile of daily returns."
    },
    {
      authors: "Baptista, A. M., & Alexander, G. J.",
      year: "2006",
      title: "Portfolio Selection with a Drawdown Constraint",
      journal: "Journal of Banking & Finance, Vol. 30, No. 11, pp. 3171–3189",
      purpose: "Justification for utilizing Maximum Drawdown as the primary criterion for crisis-period portfolio risk labeling."
    },
    {
      authors: "Goldberg, L. R., & Mahmoud, O.",
      year: "2014",
      title: "Drawdown: From Practice to Theory and Back Again",
      journal: "Mathematics and Financial Economics, Vol. 8, No. 3, pp. 275–297",
      purpose: "Theoretical properties of drawdown distributions and recovery dynamics following severe equity market troughs."
    },
    {
      authors: "National Stock Exchange of India (NSE Indices)",
      year: "2024",
      title: "NIFTY 50 Index – Index Methodology and Historical Data",
      journal: "NSE India Publications",
      purpose: "Primary benchmark index reference used to validate the 5% peak-to-trough decline criterion across stress windows."
    },
    {
      authors: "Reserve Bank of India (RBI)",
      year: "2023",
      title: "Chronology of Major Policy Announcements: April 2022 to March 2023",
      journal: "RBI Annual Report 2022–23",
      purpose: "Official chronology supporting the RBI Rate Hike Cycle stress window (repo rate hike from 4.0% to 6.5%)."
    }
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-4 h-4" />
          <span>Quantitative Research Methodology &amp; Formulations</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
          Research Methodology &amp; Metric Definitions
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Formal mathematical formulations, threshold rules, portfolio construction protocols, and peer-reviewed citations guiding NiftyStress-44.
        </p>
      </div>

      {/* Mathematical Formulations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">1. Maximum Drawdown (MDD)</h3>
              <p className="text-xs text-slate-500">Peak-to-trough equity decline percentage</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 space-y-1.5">
            <div>{"W_t = ∏(1 + r_τ)   [Cumulative Portfolio Wealth]"}</div>
            <div>{"M_t = max_{τ ≤ t} (W_τ)   [Running Peak]"}</div>
            <div className="text-rose-700 font-bold">{"MDD = min_t [(W_t - M_t) / M_t] × 100%"}</div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            MDD measures the largest percentage loss from a preceding high-water mark inside the designated window, expressed as a signed negative percentage.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">2. Value at Risk (VaR 95%)</h3>
              <p className="text-xs text-slate-500">5th percentile daily return quantile</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 space-y-1.5">
            <div>{"F_R(x) = P(R_t ≤ x)   [Empirical Return Distribution]"}</div>
            <div className="text-amber-700 font-bold">{"VaR_0.95 = F_R^{-1}(0.05) × 100%"}</div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Computed via non-parametric historical simulation from daily simple returns during the window. Reported as a signed daily return quantile.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <ArrowDownRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">3. Sharpe Ratio Change (ΔSharpe)</h3>
              <p className="text-xs text-slate-500">Window performance relative to 90-day baseline</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 space-y-1.5">
            <div>{"Sharpe = (μ / σ) × √252"}</div>
            <div className="text-blue-700 font-bold">{"ΔSharpe = Sharpe_stress − Sharpe_baseline"}</div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Measures the change in annualized risk-adjusted performance relative to the 90-calendar-day pre-window baseline. Negative values indicate deterioration.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">4. Recovery Days</h3>
              <p className="text-xs text-slate-500">Trading days elapsed from trough back to peak</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 space-y-1.5">
            <div>{"t_peak = argmax(W_t),   t_trough = argmin(Drawdown_t)"}</div>
            <div className="text-indigo-700 font-bold">{"t_rec = min { t > t_trough : W_t ≥ W_{t_peak} }"}</div>
            <div>{"Recovery Days = t_rec − t_trough   [NaN if t_rec > window_end]"}</div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            If the portfolio does not regain its pre-trough peak prior to the window end date, window-censored recovery is recorded as NaN while extended tracking follows through 2024.
          </p>
        </div>
      </div>

      {/* Official Risk Threshold Definition Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <Layers className="w-4 h-4 text-blue-700" />
          <span>Official Risk Labeling Rules (Objective 2 Specification)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1.5">
            <div className="text-xs font-bold text-rose-800 uppercase tracking-wider">High Risk Class</div>
            <div className="text-base font-bold font-mono text-slate-900">MDD &lt; -15.0%</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Severe capital impairment (26 crisis records). Requires aggressive hedging or defensive rotation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
            <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">Medium Risk Class</div>
            <div className="text-base font-bold font-mono text-slate-900">-15.0% ≤ MDD &lt; -5.0%</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Moderate portfolio drawdown (18 crisis records). Partial hedging and defensive allocation help cushion losses.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
            <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Low Risk Class</div>
            <div className="text-base font-bold font-mono text-slate-900">MDD ≥ -5.0%</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Resilient regime (0 crisis records due to ≥ 5% NIFTY 50 hurdle; 11/11 sectors in Late-2023 Calm Control).
            </p>
          </div>
        </div>
      </div>

      {/* References Section */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <FileText className="w-4 h-4 text-blue-700" />
          <span>Peer-Reviewed &amp; Institutional References</span>
        </h3>

        <div className="divide-y divide-slate-200">
          {references.map((ref, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1">
              <div className="text-xs font-semibold text-blue-800">
                {ref.authors} ({ref.year}). &ldquo;{ref.title}.&rdquo;
              </div>
              <div className="text-xs text-slate-700 italic">{ref.journal}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                <strong className="text-slate-700">Application:</strong> {ref.purpose}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
