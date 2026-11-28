import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
  ReferenceLine,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';
import {
  BarChart3,
  Activity,
  Layers,
  Crosshair
} from 'lucide-react';
import { RiskRecord, TrajectoryPoint, StressEventItem, CalmBenchmarkResponse } from '../types';
import { api } from '../services/api';

interface AnalyticsPageProps {
  records: RiskRecord[];
  stressEvents: StressEventItem[];
  calmBenchmark: CalmBenchmarkResponse | null;
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function pearsonR(xs: number[], ys: number[]): number {
  if (xs.length < 2 || xs.length !== ys.length) return 0;
  const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  records,
  stressEvents,
  calmBenchmark
}) => {
  const [selectedEvent, setSelectedEvent] = useState<string>('COVID-19 Crash');
  const [selectedMetric, setSelectedMetric] = useState<'mdd' | 'var' | 'sharpe' | 'recovery'>('mdd');
  const [sortByMetric, setSortByMetric] = useState<'severity' | 'alpha'>('severity');
  const [showCalmInScatter, setShowCalmInScatter] = useState<boolean>(true);

  const [trajectorySector, setTrajectorySector] = useState<string>('Banking');
  const [trajectoryRange, setTrajectoryRange] = useState<'all' | 'covid' | 'tightening' | 'calm'>('all');
  const [rawTrajectory, setRawTrajectory] = useState<TrajectoryPoint[]>([]);
  const [loadingTrajectory, setLoadingTrajectory] = useState<boolean>(false);

  const isCalmEventSelected =
    calmBenchmark !== null && selectedEvent === calmBenchmark.window_name;

  // Records for Chart 1
  const chartRecords = useMemo(() => {
    const base = isCalmEventSelected && calmBenchmark
      ? calmBenchmark.records
      : records.filter((r) => r.stress_event === selectedEvent);

    const mapped = base.map((r) => ({
      ...r,
      sectorLabel: r.sector.replace(/_/g, ' '),
      recoveryMetric: r.recovery_days_extended ?? r.recovery_days ?? 0
    }));

    if (sortByMetric === 'alpha') {
      return [...mapped].sort((a, b) => a.sector.localeCompare(b.sector));
    }
    const key =
      selectedMetric === 'mdd'
        ? 'max_drawdown_pct'
        : selectedMetric === 'var'
        ? 'var_95'
        : selectedMetric === 'sharpe'
        ? 'sharpe_drop'
        : 'recoveryMetric';
    return [...mapped].sort((a, b) =>
      selectedMetric === 'recovery' ? b[key] - a[key] : a[key] - b[key]
    );
  }, [records, calmBenchmark, isCalmEventSelected, selectedEvent, selectedMetric, sortByMetric]);

  // Graph Metrics for Chart 1
  const barMetrics = useMemo(() => {
    const vals = chartRecords
      .map((r) =>
        selectedMetric === 'mdd'
          ? r.max_drawdown_pct
          : selectedMetric === 'var'
          ? r.var_95
          : selectedMetric === 'sharpe'
          ? r.sharpe_drop
          : (r.recovery_days_extended ?? r.recovery_days ?? null)
      )
      .filter((v): v is number => v !== null && v !== undefined);

    if (vals.length === 0) return null;
    const meanVal = vals.reduce((a, b) => a + b, 0) / vals.length;
    const medVal = median(vals);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);

    const worstRec = chartRecords.reduce((acc, cur) => {
      const curV =
        selectedMetric === 'mdd'
          ? cur.max_drawdown_pct
          : selectedMetric === 'var'
          ? cur.var_95
          : selectedMetric === 'sharpe'
          ? cur.sharpe_drop
          : (cur.recovery_days_extended ?? cur.recovery_days ?? 0);
      const accV =
        selectedMetric === 'mdd'
          ? acc.max_drawdown_pct
          : selectedMetric === 'var'
          ? acc.var_95
          : selectedMetric === 'sharpe'
          ? acc.sharpe_drop
          : (acc.recovery_days_extended ?? acc.recovery_days ?? 0);
      if (selectedMetric === 'recovery') return curV > accV ? cur : acc;
      return curV < accV ? cur : acc;
    }, chartRecords[0]);

    const bestRec = chartRecords.reduce((acc, cur) => {
      const curV =
        selectedMetric === 'mdd'
          ? cur.max_drawdown_pct
          : selectedMetric === 'var'
          ? cur.var_95
          : selectedMetric === 'sharpe'
          ? cur.sharpe_drop
          : (cur.recovery_days_extended ?? cur.recovery_days ?? 0);
      const accV =
        selectedMetric === 'mdd'
          ? acc.max_drawdown_pct
          : selectedMetric === 'var'
          ? acc.var_95
          : selectedMetric === 'sharpe'
          ? acc.sharpe_drop
          : (acc.recovery_days_extended ?? acc.recovery_days ?? 0);
      if (selectedMetric === 'recovery') return curV < accV ? cur : acc;
      return curV > accV ? cur : acc;
    }, chartRecords[0]);

    const unit = selectedMetric === 'mdd' || selectedMetric === 'var' ? '%' : selectedMetric === 'recovery' ? ' d' : '';

    return {
      mean: `${meanVal.toFixed(2)}${unit}`,
      median: `${medVal.toFixed(2)}${unit}`,
      range: `${minVal.toFixed(2)}${unit} to ${maxVal.toFixed(2)}${unit}`,
      worst: `${worstRec.sectorLabel} (${(selectedMetric === 'recovery' ? maxVal : minVal).toFixed(2)}${unit})`,
      best: `${bestRec.sectorLabel} (${(selectedMetric === 'recovery' ? minVal : maxVal).toFixed(2)}${unit})`,
      highCnt: chartRecords.filter((r) => r.risk_label === 'High').length,
      medCnt: chartRecords.filter((r) => r.risk_label === 'Medium').length,
      lowCnt: chartRecords.filter((r) => r.risk_label === 'Low').length
    };
  }, [chartRecords, selectedMetric]);

  // Scatter Data & Metrics (Chart 2)
  const scatterGroups = useMemo(() => {
    const highPts = records
      .filter((r) => r.risk_label === 'High')
      .map((r) => ({
        x: r.var_95,
        y: r.max_drawdown_pct,
        sector: r.sector.replace(/_/g, ' '),
        event: r.stress_event,
        label: r.risk_label
      }));
    const medPts = records
      .filter((r) => r.risk_label === 'Medium')
      .map((r) => ({
        x: r.var_95,
        y: r.max_drawdown_pct,
        sector: r.sector.replace(/_/g, ' '),
        event: r.stress_event,
        label: r.risk_label
      }));
    const lowPts =
      showCalmInScatter && calmBenchmark
        ? calmBenchmark.records.map((r) => ({
            x: r.var_95,
            y: r.max_drawdown_pct,
            sector: r.sector.replace(/_/g, ' '),
            event: calmBenchmark.window_name,
            label: 'Low'
          }))
        : [];

    const allCombined = [...highPts, ...medPts, ...lowPts];
    const corr = pearsonR(
      allCombined.map((p) => p.x),
      allCombined.map((p) => p.y)
    );
    const crisisMeanMdd =
      records.length > 0
        ? records.reduce((s, r) => s + r.max_drawdown_pct, 0) / records.length
        : 0;
    const calmMeanMdd =
      calmBenchmark && calmBenchmark.records.length > 0
        ? calmBenchmark.records.reduce((s, r) => s + r.max_drawdown_pct, 0) /
          calmBenchmark.records.length
        : 0;

    return {
      highPts,
      medPts,
      lowPts,
      corr,
      crisisMeanMdd,
      calmMeanMdd,
      totalPoints: allCombined.length
    };
  }, [records, calmBenchmark, showCalmInScatter]);

  // Fetch sector trajectory
  useEffect(() => {
    setLoadingTrajectory(true);
    api
      .getSectorTrajectory(trajectorySector)
      .then((res) => {
        setRawTrajectory(res.trajectory);
        setLoadingTrajectory(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingTrajectory(false);
      });
  }, [trajectorySector]);

  // Filtered trajectory + metrics
  const { sampledTrajectory, trajectoryMetrics } = useMemo(() => {
    let filtered = rawTrajectory;
    if (trajectoryRange === 'covid') {
      filtered = rawTrajectory.filter((p) => p.date >= '2020-01-15' && p.date <= '2020-06-30');
    } else if (trajectoryRange === 'tightening') {
      filtered = rawTrajectory.filter((p) => p.date >= '2022-01-01' && p.date <= '2023-12-31');
    } else if (trajectoryRange === 'calm') {
      filtered = rawTrajectory.filter((p) => p.date >= '2023-10-30' && p.date <= '2023-12-13');
    }

    if (filtered.length === 0) {
      return { sampledTrajectory: [], trajectoryMetrics: null };
    }

    // Re-base cumulative return to start of selected window for clean interpretation
    const baseFactor = 1 + filtered[0].cum_return_pct / 100;
    const rebased = filtered.map((p) => ({
      ...p,
      window_return_pct:
        trajectoryRange === 'all'
          ? p.cum_return_pct
          : Number((((1 + p.cum_return_pct / 100) / baseFactor - 1) * 100).toFixed(2))
    }));

    const step = rebased.length > 450 ? 2 : 1;
    const sampled = rebased.filter((_, idx) => idx % step === 0);

    const finalRet = rebased[rebased.length - 1].window_return_pct;
    const peakRet = Math.max(...rebased.map((p) => p.window_return_pct));
    const worstDd = Math.min(...rebased.map((p) => p.drawdown_pct));
    const meanDd = rebased.reduce((s, p) => s + p.drawdown_pct, 0) / rebased.length;
    const highZoneDays = rebased.filter((p) => p.drawdown_pct < -15).length;
    const lowZoneDays = rebased.filter((p) => p.drawdown_pct >= -5).length;

    const dailyRets = rebased.map((p) => p.daily_return_pct);
    const meanDaily = dailyRets.reduce((a, b) => a + b, 0) / dailyRets.length;
    const variance =
      dailyRets.reduce((a, b) => a + Math.pow(b - meanDaily, 2), 0) /
      Math.max(1, dailyRets.length - 1);
    const annVol = Math.sqrt(variance) * Math.sqrt(252);

    return {
      sampledTrajectory: sampled,
      trajectoryMetrics: {
        tradingDays: rebased.length,
        finalRet: `${finalRet >= 0 ? '+' : ''}${finalRet.toFixed(2)}%`,
        peakRet: `${peakRet >= 0 ? '+' : ''}${peakRet.toFixed(2)}%`,
        annVol: `${annVol.toFixed(2)}%`,
        worstDd: `${worstDd.toFixed(2)}%`,
        meanDd: `${meanDd.toFixed(2)}%`,
        highZonePct: `${((highZoneDays / rebased.length) * 100).toFixed(1)}% (${highZoneDays}d)`,
        lowZonePct: `${((lowZoneDays / rebased.length) * 100).toFixed(1)}% (${lowZoneDays}d)`
      }
    };
  }, [rawTrajectory, trajectoryRange]);

  const sectorsList = useMemo(
    () => Array.from(new Set(records.map((r) => r.sector))).sort(),
    [records]
  );

  const yAxisTitle =
    selectedMetric === 'mdd'
      ? 'Maximum Drawdown (%)'
      : selectedMetric === 'var'
      ? 'Daily VaR 95% (%)'
      : selectedMetric === 'sharpe'
      ? 'Sharpe Ratio Change (ΔSharpe)'
      : 'Recovery Duration (Trading Days)';

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
          <BarChart3 className="w-4 h-4" />
          <span>Cross-Sector Downside Analytics</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
          Portfolio Downside Risk Analytics
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Interactive visualizations with labeled axes and computed graph statistics across all 11 NIFTY sectors, 4 macroeconomic stress events, and the Calm-Market Low-Risk control window.
        </p>
      </div>

      {/* Chart 1: Event-wise Metric Comparison Bar Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-blue-700" />
              <span>Chart 1: Cross-Sector Risk Comparison</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparing all 11 sectors for the selected window. Colors indicate risk label when viewing MDD.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Event Selector */}
            <select
              aria-label="Select event or calm control"
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="bg-white text-slate-800 text-xs font-medium rounded-lg px-3 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
            >
              {stressEvents.map((e) => (
                <option key={e.event_id} value={e.event_name}>
                  {e.event_name}
                </option>
              ))}
              {calmBenchmark && (
                <option value={calmBenchmark.window_name}>
                  {calmBenchmark.window_name} (Low Risk Control)
                </option>
              )}
            </select>

            {/* Metric Selector */}
            <div className="flex items-center space-x-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
              {(
                [
                  { id: 'mdd', label: 'MDD (%)' },
                  { id: 'var', label: 'VaR 95%' },
                  { id: 'sharpe', label: 'Sharpe Change' },
                  { id: 'recovery', label: 'Recovery Days' }
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMetric(m.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    selectedMetric === m.id
                      ? 'bg-white text-blue-800 shadow-xs border border-slate-200 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Sort Toggle */}
            <button
              type="button"
              onClick={() => setSortByMetric((s) => (s === 'severity' ? 'alpha' : 'severity'))}
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-medium"
            >
              Sort: {sortByMetric === 'severity' ? 'By Severity' : 'A–Z'}
            </button>
          </div>
        </div>

        {/* Graph Summary Metrics Strip */}
        {barMetrics && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Mean</div>
              <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">{barMetrics.mean}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Median</div>
              <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">{barMetrics.median}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Worst Sector</div>
              <div className="text-xs font-bold font-mono tabular-nums text-rose-700 mt-1 truncate" title={barMetrics.worst}>
                {barMetrics.worst}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Most Resilient</div>
              <div className="text-xs font-bold font-mono tabular-nums text-emerald-700 mt-1 truncate" title={barMetrics.best}>
                {barMetrics.best}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
              <div className="text-[11px] text-slate-500">Window Risk Label Counts</div>
              <div className="text-xs font-semibold font-mono tabular-nums mt-1 flex items-center space-x-3">
                <span className="text-rose-700">High: {barMetrics.highCnt}</span>
                <span className="text-amber-700">Medium: {barMetrics.medCnt}</span>
                <span className="text-emerald-700">Low: {barMetrics.lowCnt}</span>
              </div>
            </div>
          </div>
        )}

        {/* Bar Chart */}
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartRecords} margin={{ top: 20, right: 25, left: 25, bottom: 70 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="sectorLabel"
                stroke="#64748B"
                tick={{ fill: '#334155', fontSize: 11 }}
                interval={0}
                angle={-30}
                textAnchor="end"
                height={60}
                label={{
                  value: 'NIFTY Sector Portfolio (11 Equal-Weighted Sectors)',
                  position: 'bottom',
                  offset: 12,
                  fill: '#334155',
                  fontSize: 12,
                  fontWeight: 600
                }}
              />
              <YAxis
                stroke="#64748B"
                tick={{ fill: '#334155', fontSize: 11 }}
                tickFormatter={(val) => {
                  if (selectedMetric === 'mdd' || selectedMetric === 'var') return `${val}%`;
                  if (selectedMetric === 'recovery') return `${val}d`;
                  return Number(val).toFixed(1);
                }}
                label={{
                  value: yAxisTitle,
                  angle: -90,
                  position: 'insideLeft',
                  offset: -10,
                  style: { textAnchor: 'middle', fill: '#334155', fontSize: 12, fontWeight: 600 }
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#CBD5E1',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#0F172A',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)'
                }}
                formatter={(val: any) => {
                  if (val === null || val === undefined) return ['Censored (NaN)', yAxisTitle];
                  if (selectedMetric === 'mdd' || selectedMetric === 'var') return [`${Number(val).toFixed(2)}%`, yAxisTitle];
                  if (selectedMetric === 'recovery') return [`${val} trading days`, yAxisTitle];
                  return [Number(val).toFixed(2), yAxisTitle];
                }}
              />
              {selectedMetric === 'mdd' && (
                <>
                  <ReferenceLine
                    y={-15}
                    stroke="#BE123C"
                    strokeDasharray="4 4"
                    label={{ value: 'High Risk (-15%)', position: 'insideBottomRight', fill: '#BE123C', fontSize: 10, fontWeight: 600 }}
                  />
                  <ReferenceLine
                    y={-5}
                    stroke="#047857"
                    strokeDasharray="4 4"
                    label={{ value: 'Low Risk (-5%)', position: 'insideTopRight', fill: '#047857', fontSize: 10, fontWeight: 600 }}
                  />
                </>
              )}
              <Bar
                dataKey={
                  selectedMetric === 'mdd'
                    ? 'max_drawdown_pct'
                    : selectedMetric === 'var'
                    ? 'var_95'
                    : selectedMetric === 'sharpe'
                    ? 'sharpe_drop'
                    : 'recoveryMetric'
                }
                radius={[4, 4, 0, 0]}
              >
                {chartRecords.map((entry, idx) => {
                  let color = '#1D4ED8';
                  if (selectedMetric === 'mdd') {
                    color =
                      entry.risk_label === 'High'
                        ? '#E11D48'
                        : entry.risk_label === 'Medium'
                        ? '#D97706'
                        : '#059669';
                  } else if (selectedMetric === 'var') {
                    color = '#D97706';
                  } else if (selectedMetric === 'sharpe') {
                    color = entry.sharpe_drop < 0 ? '#1D4ED8' : '#059669';
                  } else {
                    color = '#6366F1';
                  }
                  return <Cell key={`cell-${idx}`} fill={color} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Tail Risk (VaR 95%) vs Drawdown (MDD) Scatter Plot */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Crosshair className="w-5 h-5 text-blue-700" />
              <span>Chart 2: Daily Tail Risk (VaR 95%) vs. Maximum Drawdown</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualizing risk regime separation across High, Medium, and Calm Low-Risk observations with threshold boundaries.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCalmInScatter((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors self-start sm:self-auto ${
              showCalmInScatter
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            {showCalmInScatter ? 'Showing +11 Calm Low-Risk Points' : 'Include +11 Calm Low-Risk Points'}
          </button>
        </div>

        {/* Scatter Graph Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Observations Plotted</div>
            <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {scatterGroups.totalPoints} ({scatterGroups.highPts.length}H · {scatterGroups.medPts.length}M · {scatterGroups.lowPts.length}L)
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Pearson Correlation (r)</div>
            <div className="text-sm font-bold font-mono tabular-nums text-blue-700 mt-0.5">
              r = {scatterGroups.corr.toFixed(3)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Mean Crisis MDD</div>
            <div className="text-sm font-bold font-mono tabular-nums text-rose-700 mt-0.5">
              {scatterGroups.crisisMeanMdd.toFixed(2)}%
            </div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-[11px] text-emerald-800">Mean Calm Control MDD</div>
            <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
              {scatterGroups.calmMeanMdd.toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 25, left: 25, bottom: 32 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                type="number"
                dataKey="x"
                name="VaR 95%"
                stroke="#64748B"
                tick={{ fill: '#334155', fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
                label={{
                  value: 'Daily Value at Risk — VaR 95% (%)',
                  position: 'bottom',
                  offset: 10,
                  fill: '#334155',
                  fontSize: 12,
                  fontWeight: 600
                }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Max Drawdown"
                stroke="#64748B"
                tick={{ fill: '#334155', fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
                label={{
                  value: 'Maximum Drawdown — MDD (%)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: -10,
                  style: { textAnchor: 'middle', fill: '#334155', fontSize: 12, fontWeight: 600 }
                }}
              />
              <ZAxis range={[65, 65]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#CBD5E1',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#0F172A'
                }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const p = payload[0].payload;
                  return (
                    <div className="bg-white border border-slate-300 rounded-xl p-3 shadow-md text-xs space-y-1">
                      <div className="font-bold text-slate-900">{p.sector}</div>
                      <div className="text-slate-600">{p.event}</div>
                      <div className="font-mono text-slate-800">MDD: {Number(p.y).toFixed(2)}%</div>
                      <div className="font-mono text-slate-800">VaR 95%: {Number(p.x).toFixed(2)}%</div>
                      <div className="font-semibold text-blue-700">{p.label} Risk</div>
                    </div>
                  );
                }}
              />
              <ReferenceLine y={-15} stroke="#BE123C" strokeDasharray="4 4" />
              <ReferenceLine y={-5} stroke="#047857" strokeDasharray="4 4" />
              <Scatter name="High Risk (< -15%)" data={scatterGroups.highPts} fill="#E11D48" />
              <Scatter name="Medium Risk (-15% to -5%)" data={scatterGroups.medPts} fill="#D97706" />
              {showCalmInScatter && (
                <Scatter name="Low Risk Calm Control (≥ -5%)" data={scatterGroups.lowPts} fill="#059669" />
              )}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-700 pt-1">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-600" />
            <span>High Risk (&lt; -15%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-600" />
            <span>Medium Risk (-15% to -5%)</span>
          </div>
          {showCalmInScatter && (
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-600" />
              <span>Low Risk Calm Control (≥ -5%)</span>
            </div>
          )}
        </div>
      </div>

      {/* Charts 3 & 4: Historical Cumulative Return & Underwater Drawdown Profile */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
              Daily Historical Series (2019–2024)
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-1.5 flex items-center space-x-2">
              <Activity className="w-5 h-5 text-blue-700" />
              <span>Charts 3 &amp; 4: Sector Wealth &amp; Underwater Drawdown Trajectory</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily cumulative return and peak-to-trough drawdown computed from real NSE constituent equities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center space-x-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
              {(
                [
                  { id: 'all', label: '2019–2024' },
                  { id: 'covid', label: 'COVID-19' },
                  { id: 'tightening', label: '2022–23 Shocks' },
                  { id: 'calm', label: 'Late-2023 Calm' }
                ] as const
              ).map((rng) => (
                <button
                  key={rng.id}
                  type="button"
                  onClick={() => setTrajectoryRange(rng.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    trajectoryRange === rng.id
                      ? 'bg-white text-blue-800 shadow-xs border border-slate-200 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rng.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Select sector for trajectory"
              value={trajectorySector}
              onChange={(e) => setTrajectorySector(e.target.value)}
              className="bg-white text-slate-900 text-xs rounded-lg px-3 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 font-semibold"
            >
              {sectorsList.map((s) => (
                <option key={s} value={s}>
                  NIFTY {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Trajectory Graph Metrics */}
        {trajectoryMetrics && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Period Return</div>
              <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
                {trajectoryMetrics.finalRet}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Peak Return</div>
              <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {trajectoryMetrics.peakRet}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Annualized Volatility</div>
              <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {trajectoryMetrics.annVol}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Worst Drawdown</div>
              <div className="text-sm font-bold font-mono tabular-nums text-rose-700 mt-0.5">
                {trajectoryMetrics.worstDd}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Days in High (&lt;-15%)</div>
              <div className="text-xs font-bold font-mono tabular-nums text-rose-700 mt-1">
                {trajectoryMetrics.highZonePct}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Days in Low (≥-5%)</div>
              <div className="text-xs font-bold font-mono tabular-nums text-emerald-700 mt-1">
                {trajectoryMetrics.lowZonePct}
              </div>
            </div>
          </div>
        )}

        {/* Chart 3: Cumulative Returns Curve */}
        <div>
          <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between">
            <span>Chart 3: Cumulative Wealth Growth (% Change over Selected Window)</span>
            <span className="text-blue-700 font-mono">NIFTY {trajectorySector.replace(/_/g, ' ')}</span>
          </div>
          <div className="h-72 w-full">
            {loadingTrajectory ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Loading daily return series...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sampledTrajectory} margin={{ top: 10, right: 25, left: 25, bottom: 28 }}>
                  <defs>
                    <linearGradient id="cumRetLightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#64748B"
                    tick={{ fill: '#334155', fontSize: 11 }}
                    minTickGap={55}
                    label={{
                      value: 'Trading Date (YYYY-MM-DD)',
                      position: 'bottom',
                      offset: 8,
                      fill: '#334155',
                      fontSize: 12,
                      fontWeight: 600
                    }}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#334155', fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                    label={{
                      value: 'Cumulative Return (%)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: -10,
                      style: { textAnchor: 'middle', fill: '#334155', fontSize: 12, fontWeight: 600 }
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#CBD5E1',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#0F172A'
                    }}
                    formatter={(v: any) => [`${v}%`, 'Cumulative Return']}
                  />
                  <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="3 3" />
                  <Area
                    type="monotone"
                    dataKey="window_return_pct"
                    stroke="#059669"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#cumRetLightGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 4: Underwater Drawdown Curve */}
        <div className="pt-4 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between">
            <span>Chart 4: Underwater Drawdown Profile (% Decline from Running Peak)</span>
            <span className="text-rose-700 font-mono">Threshold Lines: -5% (Low) · -15% (High)</span>
          </div>
          <div className="h-64 w-full">
            {loadingTrajectory ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Loading drawdown series...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sampledTrajectory} margin={{ top: 10, right: 25, left: 25, bottom: 28 }}>
                  <defs>
                    <linearGradient id="ddLightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E11D48" stopOpacity={0.04} />
                      <stop offset="95%" stopColor="#E11D48" stopOpacity={0.28} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#64748B"
                    tick={{ fill: '#334155', fontSize: 11 }}
                    minTickGap={55}
                    label={{
                      value: 'Trading Date (YYYY-MM-DD)',
                      position: 'bottom',
                      offset: 8,
                      fill: '#334155',
                      fontSize: 12,
                      fontWeight: 600
                    }}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#334155', fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                    domain={['auto', 0]}
                    label={{
                      value: 'Drawdown from Peak (%)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: -10,
                      style: { textAnchor: 'middle', fill: '#334155', fontSize: 12, fontWeight: 600 }
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#CBD5E1',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#0F172A'
                    }}
                    formatter={(v: any) => [`${v}%`, 'Drawdown from Peak']}
                  />
                  <ReferenceLine y={-5} stroke="#047857" strokeDasharray="4 4" />
                  <ReferenceLine y={-15} stroke="#BE123C" strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="drawdown_pct"
                    stroke="#E11D48"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#ddLightGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
