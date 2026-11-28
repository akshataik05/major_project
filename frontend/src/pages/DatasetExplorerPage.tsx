import React, { useState, useMemo } from 'react';
import {
  Database,
  Search,
  Download,
  FileSpreadsheet,
  ArrowUpDown,
  RotateCcw,
  Info,
  ShieldCheck
} from 'lucide-react';
import { RiskRecord, CalmBenchmarkResponse } from '../types';

interface DatasetExplorerPageProps {
  records: RiskRecord[];
  calmBenchmark: CalmBenchmarkResponse | null;
}

export const DatasetExplorerPage: React.FC<DatasetExplorerPageProps> = ({
  records,
  calmBenchmark
}) => {
  const [includeCalm, setIncludeCalm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [selectedEvent, setSelectedEvent] = useState('ALL');
  const [selectedLabel, setSelectedLabel] = useState('ALL');
  const [sortField, setSortField] = useState<keyof RiskRecord>('max_drawdown_pct');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const activeDataset = useMemo(() => {
    if (includeCalm && calmBenchmark) {
      return [...records, ...calmBenchmark.records];
    }
    return records;
  }, [records, calmBenchmark, includeCalm]);

  const sectors = useMemo(
    () => ['ALL', ...Array.from(new Set(activeDataset.map((r) => r.sector))).sort()],
    [activeDataset]
  );
  const events = useMemo(
    () => ['ALL', ...Array.from(new Set(activeDataset.map((r) => r.stress_event)))],
    [activeDataset]
  );
  const labels = ['ALL', 'High', 'Medium', 'Low'];

  const hasActiveFilters =
    searchTerm !== '' ||
    selectedSector !== 'ALL' ||
    selectedEvent !== 'ALL' ||
    selectedLabel !== 'ALL';

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedSector('ALL');
    setSelectedEvent('ALL');
    setSelectedLabel('ALL');
  };

  const filteredRecords = useMemo(() => {
    return activeDataset
      .filter((r) => {
        const matchesSearch =
          r.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.stress_event.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.risk_label.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSector = selectedSector === 'ALL' || r.sector === selectedSector;
        const matchesEvent = selectedEvent === 'ALL' || r.stress_event === selectedEvent;
        const matchesLabel = selectedLabel === 'ALL' || r.risk_label === selectedLabel;
        return matchesSearch && matchesSector && matchesEvent && matchesLabel;
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortOrder === 'asc' ? valA - valB : valB - valA;
        }
        return sortOrder === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [activeDataset, searchTerm, selectedSector, selectedEvent, selectedLabel, sortField, sortOrder]);

  const toggleSort = (field: keyof RiskRecord) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const exportFilteredCsv = () => {
    const headers = [
      'sector',
      'stress_event',
      'window_start',
      'window_end',
      'max_drawdown_pct',
      'var_95',
      'recovery_days',
      'sharpe_drop',
      'risk_label'
    ];
    const rows = filteredRecords.map((r) =>
      [
        r.sector,
        `"${r.stress_event}"`,
        r.window_start,
        r.window_end,
        r.max_drawdown_pct,
        r.var_95,
        r.recovery_days ?? '',
        r.sharpe_drop,
        r.risk_label
      ].join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = includeCalm ? 'NiftyStress44_with_calm_control.csv' : 'NiftyStress44_filtered.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
            <Database className="w-4 h-4" />
            <span>NiftyStress-44 Final Benchmark Dataset</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
            Certified Dataset Explorer
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Certified 9-column schema for NiftyStress-44, with an optional toggle to include the 11 Late-2023 Calm-Market Low-Risk control records.
          </p>
        </div>

        {/* Download Buttons */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <a
            href="/api/export/csv"
            download="NiftyStress44_final.csv"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Official CSV (44)</span>
          </a>
          <a
            href="/api/export/excel"
            download="risk_label_matrix.xlsx"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Matrix (XLSX)</span>
          </a>
          <button
            type="button"
            onClick={exportFilteredCsv}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export Filtered ({filteredRecords.length})</span>
          </button>
        </div>
      </div>

      {/* Dataset Scope Switch (Official 44 vs +11 Calm Low-Risk) */}
      {calmBenchmark && (
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Dataset Scope:</strong>{' '}
              {includeCalm
                ? 'Showing 44 Crisis Records + 11 Calm-Market Low-Risk Control Records (55 total).'
                : 'Showing Official NiftyStress-44 Crisis Benchmark (44 records: 26 High, 18 Medium, 0 Low).'}
            </span>
          </div>
          <div className="flex items-center space-x-1 p-1 rounded-lg bg-slate-100 border border-slate-200 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setIncludeCalm(false);
                if (selectedEvent === calmBenchmark.window_name) setSelectedEvent('ALL');
              }}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                !includeCalm ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Official Crisis (44)
            </button>
            <button
              type="button"
              onClick={() => setIncludeCalm(true)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                includeCalm ? 'bg-emerald-700 text-white shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              + Calm Low-Risk (55)
            </button>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search Input */}
        <div className="relative lg:col-span-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search sector or event"
            placeholder="Search sector or event..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white text-slate-800 text-xs rounded-lg pl-9 pr-3 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 placeholder:text-slate-400"
          />
        </div>

        {/* Sector Filter */}
        <select
          aria-label="Filter by sector"
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
          className="w-full bg-white text-slate-800 text-xs rounded-lg px-3 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
        >
          {sectors.map((s) => (
            <option key={s} value={s}>
              {s === 'ALL' ? 'All Sectors (11)' : s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>

        {/* Event Filter */}
        <select
          aria-label="Filter by stress event"
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
          className="w-full bg-white text-slate-800 text-xs rounded-lg px-3 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
        >
          {events.map((e) => (
            <option key={e} value={e}>
              {e === 'ALL' ? `All Windows (${events.length - 1})` : e}
            </option>
          ))}
        </select>

        {/* Risk Label Filter */}
        <select
          aria-label="Filter by risk label"
          value={selectedLabel}
          onChange={(e) => setSelectedLabel(e.target.value)}
          className="w-full bg-white text-slate-800 text-xs rounded-lg px-3 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
        >
          {labels.map((l) => (
            <option key={l} value={l}>
              {l === 'ALL' ? 'All Risk Labels (High / Med / Low)' : `${l} Risk`}
            </option>
          ))}
        </select>

        {/* Reset Button */}
        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasActiveFilters}
          className={`inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
            hasActiveFilters
              ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900'
              : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>

      {/* Dataset Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div>
            Showing <strong className="text-slate-900 font-mono tabular-nums">{filteredRecords.length}</strong> of{' '}
            <strong className="text-slate-900 font-mono tabular-nums">{activeDataset.length}</strong> verified records
          </div>
          <div className="text-[11px] text-slate-500">
            Click column headers to sort
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th onClick={() => toggleSort('sector')} className="py-3 px-4 cursor-pointer hover:text-blue-700">
                  <div className="flex items-center space-x-1">
                    <span>sector</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th onClick={() => toggleSort('stress_event')} className="py-3 px-4 cursor-pointer hover:text-blue-700">
                  <div className="flex items-center space-x-1">
                    <span>stress_event</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center">window_start</th>
                <th className="py-3 px-3 text-center">window_end</th>
                <th onClick={() => toggleSort('max_drawdown_pct')} className="py-3 px-4 text-right cursor-pointer hover:text-blue-700">
                  <div className="flex items-center justify-end space-x-1">
                    <span>max_drawdown_pct</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th onClick={() => toggleSort('var_95')} className="py-3 px-4 text-right cursor-pointer hover:text-blue-700">
                  <div className="flex items-center justify-end space-x-1">
                    <span>var_95</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th onClick={() => toggleSort('recovery_days')} className="py-3 px-4 text-center cursor-pointer hover:text-blue-700">
                  <div className="flex items-center justify-center space-x-1">
                    <span>recovery_days</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th onClick={() => toggleSort('sharpe_drop')} className="py-3 px-4 text-right cursor-pointer hover:text-blue-700">
                  <div className="flex items-center justify-end space-x-1">
                    <span>sharpe_drop</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th onClick={() => toggleSort('risk_label')} className="py-3 px-4 text-center cursor-pointer hover:text-blue-700">
                  <div className="flex items-center justify-center space-x-1">
                    <span>risk_label</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 px-6 text-center space-y-3">
                    {selectedLabel === 'Low' && !includeCalm ? (
                      <div className="max-w-xl mx-auto space-y-2.5">
                        <div className="inline-flex items-center space-x-1.5 text-amber-800 font-semibold">
                          <Info className="w-4 h-4 text-amber-600" />
                          <span>0 Low-Risk Records in Official Crisis Dataset (NiftyStress-44)</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Because all 4 crisis windows required a NIFTY 50 decline ≥ 5.0%, every sector suffered a drawdown worse than -5.0% (mildest: FMCG at -6.68%). To inspect genuine Low-Risk sector observations from the same NSE dataset, include the Late-2023 Calm Control window.
                        </p>
                        <div className="flex items-center justify-center gap-2 pt-1">
                          {calmBenchmark && (
                            <button
                              type="button"
                              onClick={() => setIncludeCalm(true)}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                            >
                              Include 11 Calm Low-Risk Records
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                          >
                            Reset Filters
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-slate-600">No records match the selected filter criteria.</p>
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                        >
                          Reset Filters
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => {
                  const isHigh = r.risk_label === 'High';
                  const isMed = r.risk_label === 'Medium';
                  return (
                    <tr key={`${r.sector}-${r.stress_event}`} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {r.sector.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        {r.stress_event}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                        {r.window_start}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                        {r.window_end}
                      </td>
                      <td className={`py-3 px-4 text-right font-mono tabular-nums font-bold whitespace-nowrap ${
                        isHigh ? 'text-rose-700' : isMed ? 'text-amber-700' : 'text-emerald-700'
                      }`}>
                        {r.max_drawdown_pct.toFixed(2)}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                        {r.var_95.toFixed(2)}%
                      </td>
                      <td className="py-3 px-4 text-center font-mono tabular-nums whitespace-nowrap">
                        {r.recovery_days !== null ? (
                          <span className="text-slate-800">{r.recovery_days} d</span>
                        ) : (
                          <span className="text-slate-400 italic" title="Did not recover before window end date">
                            NaN
                          </span>
                        )}
                      </td>
                      <td className={`py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap ${
                        r.sharpe_drop < 0 ? 'text-rose-700' : 'text-emerald-700'
                      }`}>
                        {r.sharpe_drop > 0 ? `+${r.sharpe_drop.toFixed(2)}` : r.sharpe_drop.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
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
  );
};
