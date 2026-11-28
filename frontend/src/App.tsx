import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { OverviewPage } from './pages/OverviewPage';
import { StressEventsPage } from './pages/StressEventsPage';
import { HeatmapPage } from './pages/HeatmapPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DatasetExplorerPage } from './pages/DatasetExplorerPage';
import { ModelLabPage } from './pages/ModelLabPage';
import { QualityProvenancePage } from './pages/QualityProvenancePage';
import { MethodologyPage } from './pages/MethodologyPage';
import { AboutPage } from './pages/AboutPage';

import {
  DatasetSummary,
  StressEventItem,
  RiskMatrixResponse,
  RiskRecord,
  CalmBenchmarkResponse
} from './types';
import { api } from './services/api';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [systemStatus, setSystemStatus] = useState<string>('Connecting...');
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [stressEvents, setStressEvents] = useState<StressEventItem[]>([]);
  const [matrixData, setMatrixData] = useState<RiskMatrixResponse | null>(null);
  const [records, setRecords] = useState<RiskRecord[]>([]);
  const [calmBenchmark, setCalmBenchmark] = useState<CalmBenchmarkResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [healthRes, sumRes, eventsRes, matrixRes, recordsRes, calmRes] = await Promise.all([
        api.getHealth(),
        api.getSummary(),
        api.getStressEvents(),
        api.getRiskMatrix(),
        api.getRecords(),
        api.getCalmBenchmark()
      ]);

      setSystemStatus(`Backend Online (${healthRes.version})`);
      setSummary(sumRes);
      setStressEvents(eventsRes);
      setMatrixData(matrixRes);
      setRecords(recordsRes);
      setCalmBenchmark(calmRes);
    } catch (err) {
      console.error('Backend fetch failed:', err);
      setSystemStatus('Backend Unavailable');
      setErrorMsg('Unable to reach the FastAPI backend on port 8000. Ensure uvicorn is running and retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-slate-900 font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemStatus={systemStatus}
        totalRecords={summary?.total_records ?? 44}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="py-28 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-slate-600">Loading NiftyStress-44 Research Dashboard...</p>
          </div>
        ) : errorMsg ? (
          <div className="my-12 max-w-lg mx-auto bg-white border border-rose-200 rounded-xl p-6 text-center space-y-3 shadow-sm">
            <h3 className="text-base font-semibold text-rose-700">API Connection Error</h3>
            <p className="text-sm text-slate-600">{errorMsg}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewPage
                summary={summary}
                stressEvents={stressEvents}
                calmBenchmark={calmBenchmark}
                setActiveTab={setActiveTab}
              />
            )}
            {activeTab === 'events' && (
              <StressEventsPage
                stressEvents={stressEvents}
                calmBenchmark={calmBenchmark}
              />
            )}
            {activeTab === 'heatmap' && (
              <HeatmapPage
                matrixData={matrixData}
                calmBenchmark={calmBenchmark}
              />
            )}
            {activeTab === 'analytics' && (
              <AnalyticsPage
                records={records}
                stressEvents={stressEvents}
                calmBenchmark={calmBenchmark}
              />
            )}
            {activeTab === 'dataset' && (
              <DatasetExplorerPage
                records={records}
                calmBenchmark={calmBenchmark}
              />
            )}
            {activeTab === 'models' && <ModelLabPage />}
            {activeTab === 'quality' && <QualityProvenancePage />}
            {activeTab === 'methodology' && <MethodologyPage />}
            {activeTab === 'about' && <AboutPage />}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};
