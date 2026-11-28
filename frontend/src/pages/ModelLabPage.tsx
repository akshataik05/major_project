import React, { useState, useEffect, useMemo } from 'react';
import {
  BrainCircuit,
  ShieldAlert,
  Layers,
  BarChart2,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { ModelEvaluationResponse } from '../types';
import { api } from '../services/api';

export const ModelLabPage: React.FC = () => {
  const [modelData, setModelData] = useState<ModelEvaluationResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Prediction Simulator State
  const [simVar, setSimVar] = useState<number>(-4.5);
  const [simSharpe, setSimSharpe] = useState<number>(-1.5);
  const [prediction, setPrediction] = useState<{
    predicted_label: string;
    confidence: number;
    probabilities: { High: number; Medium: number };
    disclaimer: string;
  } | null>(null);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    api
      .getModelResults()
      .then((res) => {
        setModelData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handlePredict = async (e?: React.FormEvent, overrideVar?: number, overrideSharpe?: number) => {
    if (e) e.preventDefault();
    const v = overrideVar ?? simVar;
    const s = overrideSharpe ?? simSharpe;
    setPredicting(true);
    try {
      const res = await api.predictRisk(v, s);
      setPrediction(res);
    } catch (err) {
      console.error(err);
    } finally {
      setPredicting(false);
    }
  };

  const chartData = useMemo(() => {
    if (!modelData) return [];
    return modelData.experiments.map((exp, i) => ({
      shortName: `#${i + 1} ${exp.target_leakage === 'YES' ? 'Leaked (MDD)' : exp.experiment_name.split('(')[0].trim()}`,
      cv3Fold: Number((exp.stratified_3fold_acc * 100).toFixed(1)),
      macroF1: Number((exp.stratified_3fold_f1_macro * 100).toFixed(1)),
      locoAcc: Number((exp.leave_one_crisis_out_acc * 100).toFixed(1)),
      isLeakage: exp.target_leakage === 'YES'
    }));
  }, [modelData]);

  const summaryStats = useMemo(() => {
    if (!modelData || modelData.experiments.length === 0) return null;
    const leakFree = modelData.experiments.filter((e) => e.target_leakage === 'NO');
    const leaked = modelData.experiments.find((e) => e.target_leakage === 'YES');
    const bestClean = Math.max(...leakFree.map((e) => e.stratified_3fold_acc * 100));
    const stdClean = (leakFree[0]?.stratified_3fold_acc ?? 0) * 100;
    const inflation = leaked ? leaked.stratified_3fold_acc * 100 - stdClean : 0;
    return {
      bestClean: `${bestClean.toFixed(1)}%`,
      stdClean: `${stdClean.toFixed(1)}%`,
      leakedAcc: leaked ? `${(leaked.stratified_3fold_acc * 100).toFixed(1)}%` : 'N/A',
      inflation: `+${inflation.toFixed(1)} pp`
    };
  }, [modelData]);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
          <BrainCircuit className="w-4 h-4" />
          <span>Machine Learning Benchmark &amp; Evaluation</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
          Baseline Random Forest Model Laboratory
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Evaluation of the Random Forest classifier on NiftyStress-44 (26 High, 18 Medium; 0 Low in crisis windows) using Stratified 3-Fold CV and Leave-One-Crisis-Out validation.
        </p>
      </div>

      {/* Critical Target Leakage Safeguard Banner */}
      <div className="bg-rose-50 p-5 rounded-2xl border border-rose-200 space-y-2">
        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-xl bg-white text-rose-700 border border-rose-200 mt-0.5 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-rose-950 flex flex-wrap items-center gap-2">
              <span>Methodological Safeguard: Target Leakage Prevention</span>
              <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-mono uppercase tracking-wider">
                Audited &amp; Enforced
              </span>
            </h3>
            <p className="text-xs text-rose-900/90 leading-relaxed mt-1">
              Because the ground-truth label (<code className="font-mono bg-white px-1 rounded">risk_label</code>) is deterministically derived from Maximum Drawdown (<code className="font-mono bg-white px-1 rounded">max_drawdown_pct</code>), including MDD as an input leaks the answer (97.7% fake accuracy). The certified model strictly <strong>excludes MDD</strong> and predicts risk severity using VaR 95% and Sharpe drop alone.
            </p>
          </div>
        </div>
      </div>

      {/* Model Comparison BarChart with Axis Labels & Metrics */}
      {!loading && chartData.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <BarChart2 className="w-4 h-4 text-blue-700" />
                <span>Experiment Performance Comparison (Leak-Free vs. Leaked Sanity Check)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparing Stratified 3-Fold Accuracy, Macro F1 Score, and Leave-One-Crisis-Out Generalization.
              </p>
            </div>
          </div>

          {summaryStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Standard Leak-Free CV</div>
                <div className="text-sm font-bold font-mono tabular-nums text-blue-700 mt-0.5">{summaryStats.stdClean}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Best Leak-Free CV</div>
                <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 mt-0.5">{summaryStats.bestClean}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Leaked Sanity Check</div>
                <div className="text-sm font-bold font-mono tabular-nums text-rose-700 mt-0.5">{summaryStats.leakedAcc}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Target Leakage Inflation</div>
                <div className="text-sm font-bold font-mono tabular-nums text-amber-700 mt-0.5">{summaryStats.inflation}</div>
              </div>
            </div>
          )}

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 15, right: 20, left: 20, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  stroke="#64748B"
                  tick={{ fill: '#334155', fontSize: 11 }}
                  label={{
                    value: 'Random Forest Benchmark Experiment',
                    position: 'bottom',
                    offset: 10,
                    fill: '#334155',
                    fontSize: 12,
                    fontWeight: 600
                  }}
                />
                <YAxis
                  stroke="#64748B"
                  domain={[0, 100]}
                  tick={{ fill: '#334155', fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                  label={{
                    value: 'Evaluation Score (%)',
                    angle: -90,
                    position: 'insideLeft',
                    offset: -5,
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
                  formatter={(v: any, name: string) => [`${v}%`, name]}
                />
                <Legend verticalAlign="top" height={30} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="cv3Fold" name="Stratified 3-Fold Acc (%)" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="macroF1" name="Macro F1 Score (%)" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="locoAcc" name="Leave-One-Crisis Acc (%)" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Experiments Comparison Cards */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <Layers className="w-4 h-4 text-blue-700" />
          <span>Detailed Benchmark Breakdown &amp; Confusion Matrices</span>
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-500 text-sm">Loading model evaluation metrics...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {modelData?.experiments.map((exp, idx) => {
              const isLeakage = exp.target_leakage === 'YES';
              const importances = JSON.parse(exp.feature_importances);
              const confMatrix: number[][] = JSON.parse(exp.confusion_matrix_3fold);

              return (
                <div
                  key={exp.experiment_name}
                  className={`p-6 rounded-2xl border bg-white shadow-xs ${
                    isLeakage ? 'border-rose-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono text-slate-500">Benchmark #{idx + 1}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        isLeakage
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isLeakage ? 'SANITY CHECK (LEAKAGE)' : 'LEAK-FREE (VALID)'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">{exp.experiment_name}</h4>
                  <div className="text-xs text-slate-600 mt-1">
                    <strong className="text-slate-800">Features:</strong>{' '}
                    <span className="font-mono text-[11px]">{exp.features}</span>
                  </div>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-200">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                      <div className="text-[10px] text-slate-500">Stratified 3-Fold</div>
                      <div
                        className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
                          isLeakage ? 'text-rose-700' : 'text-blue-700'
                        }`}
                      >
                        {(exp.stratified_3fold_acc * 100).toFixed(1)}%
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Macro F1: {exp.stratified_3fold_f1_macro.toFixed(2)}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                      <div className="text-[10px] text-slate-500">Leave-One-Crisis</div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                        {(exp.leave_one_crisis_out_acc * 100).toFixed(1)}%
                      </div>
                      <div className="text-[10px] text-slate-500">Cross-crisis gen.</div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                      <div className="text-[10px] text-slate-500">70/30 Split</div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                        {(exp.test_split_70_30_acc * 100).toFixed(1)}%
                      </div>
                      <div className="text-[10px] text-slate-500">N_test = 14</div>
                    </div>
                  </div>

                  {/* Feature Importance + 3-Fold Confusion Matrix */}
                  <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-700 mb-2">
                        Feature Importances
                      </div>
                      <div className="space-y-1.5">
                        {Object.entries(importances).map(([fName, fVal]: [string, any]) => (
                          <div key={fName}>
                            <div className="flex justify-between text-[11px] text-slate-600">
                              <span className="font-mono">{fName}</span>
                              <span className="font-mono font-semibold text-slate-900">
                                {(fVal * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mt-0.5">
                              <div
                                className={`h-full rounded-full ${isLeakage ? 'bg-rose-600' : 'bg-blue-600'}`}
                                style={{ width: `${fVal * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold text-slate-700 mb-2">
                        3-Fold Confusion Matrix (N=44)
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-[10px] text-center">
                        <div />
                        <div className="font-semibold text-slate-500">Pred High</div>
                        <div className="font-semibold text-slate-500">Pred Med</div>
                        <div className="font-semibold text-slate-500 text-right pr-1 self-center">True High</div>
                        <div className="p-1.5 rounded bg-emerald-50 border border-emerald-200 font-mono font-bold text-emerald-800">
                          {confMatrix[0]?.[0] ?? 0}
                        </div>
                        <div className="p-1.5 rounded bg-rose-50 border border-rose-200 font-mono text-rose-700">
                          {confMatrix[0]?.[1] ?? 0}
                        </div>
                        <div className="font-semibold text-slate-500 text-right pr-1 self-center">True Med</div>
                        <div className="p-1.5 rounded bg-rose-50 border border-rose-200 font-mono text-rose-700">
                          {confMatrix[1]?.[0] ?? 0}
                        </div>
                        <div className="p-1.5 rounded bg-emerald-50 border border-emerald-200 font-mono font-bold text-emerald-800">
                          {confMatrix[1]?.[1] ?? 0}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Risk Prediction Simulator */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-blue-700 text-xs font-semibold uppercase tracking-wider">
              Interactive Risk Inference Simulator
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Test the Trained Leak-Free Random Forest Model
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Adjust tail risk (VaR 95%) and Sharpe change, or load a preset scenario to test live FastAPI inference.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSimVar(-8.8);
                setSimSharpe(-5.9);
                handlePredict(undefined, -8.8, -5.9);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-semibold"
            >
              Severe Crisis Preset
            </button>
            <button
              type="button"
              onClick={() => {
                setSimVar(-1.6);
                setSimSharpe(1.5);
                handlePredict(undefined, -1.6, 1.5);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold"
            >
              Moderate Crisis Preset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Controls */}
          <form onSubmit={(e) => handlePredict(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Value at Risk (VaR 95%) — Negative Daily Percentage
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="-12.0"
                  max="-1.0"
                  step="0.1"
                  value={simVar}
                  onChange={(e) => setSimVar(parseFloat(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
                <span className="w-16 font-mono tabular-nums text-sm text-blue-700 font-bold text-right">
                  {simVar.toFixed(1)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Observed crisis range: -10.60% (Metal) to -1.30% (FMCG)</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sharpe Ratio Change (Stress Sharpe − 90-Day Baseline Sharpe)
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="-10.0"
                  max="3.0"
                  step="0.1"
                  value={simSharpe}
                  onChange={(e) => setSimSharpe(parseFloat(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
                <span className="w-16 font-mono tabular-nums text-sm text-blue-700 font-bold text-right">
                  {simSharpe.toFixed(1)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Observed crisis range: -9.16 (Realty) to +3.15 (PSU Bank)</p>
            </div>

            <button
              type="submit"
              disabled={predicting}
              className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold text-xs uppercase tracking-wider transition-colors"
            >
              {predicting ? 'Classifying...' : 'Run Random Forest Classification'}
            </button>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start space-x-2">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>
                Because NiftyStress-44 contains 26 High and 18 Medium crisis records (0 Low), the trained Random Forest outputs binary crisis probabilities for High vs. Medium.
              </span>
            </div>
          </form>

          {/* Result Card */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Classifier Output (FastAPI /api/predict)
            </div>

            {prediction ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Predicted Crisis Risk Class</div>
                    <div
                      className={`text-2xl font-bold mt-0.5 ${
                        prediction.predicted_label === 'High' ? 'text-rose-700' : 'text-amber-700'
                      }`}
                    >
                      {prediction.predicted_label} Risk
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Model Confidence</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-slate-900">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Probability Bars */}
                <div className="space-y-2.5 pt-3 border-t border-slate-200">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-rose-700 font-semibold">P(High Risk)</span>
                      <span className="font-mono tabular-nums text-slate-800">
                        {(prediction.probabilities.High * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-rose-600 h-full rounded-full"
                        style={{ width: `${prediction.probabilities.High * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-amber-700 font-semibold">P(Medium Risk)</span>
                      <span className="font-mono tabular-nums text-slate-800">
                        {(prediction.probabilities.Medium * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full"
                        style={{ width: `${prediction.probabilities.Medium * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                  {prediction.disclaimer}
                </div>
              </div>
            ) : (
              <div className="py-10 text-center text-slate-500 text-xs">
                Adjust the sliders or click a preset above to run live classification.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
