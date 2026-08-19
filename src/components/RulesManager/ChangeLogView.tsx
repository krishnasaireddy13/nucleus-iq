import React, { useState, useEffect, useMemo } from 'react';
import {
  AuditChangeLogEntry,
  getStoredChangeLogs,
  clearAllAuditLogs,
  CHANGELOG_UPDATED_EVENT,
} from '../../lib/changeLogStorage';
import {
  History,
  Search,
  Download,
  Trash2,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import { downloadJsonFile, downloadCsvFile, downloadExcelFile } from '../../lib/dataExporter';

export const ChangeLogView: React.FC = () => {
  const [logs, setLogs] = useState<AuditChangeLogEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Initial fetch
    setLogs(getStoredChangeLogs());

    // Listen to real-time change log updates
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<AuditChangeLogEntry[]>;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        setLogs(customEvent.detail);
      } else {
        setLogs(getStoredChangeLogs());
      }
    };

    window.addEventListener(CHANGELOG_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(CHANGELOG_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleClearLogs = () => {
    if (window.confirm('Are you sure you want to clear the change log table?')) {
      clearAllAuditLogs();
      setLogs([]);
    }
  };

  const handleExportJson = () => {
    downloadJsonFile(logs, 'LabelMate_Database_v2_ChangeLog.json');
  };

  const handleExportCsv = () => {
    const formatted = logs.map((l) => ({
      Item: l.summary,
      Detail: l.details || '',
    }));
    downloadCsvFile(formatted as unknown as Record<string, unknown>[], 'LabelMate_Database_v2_ChangeLog.csv');
  };

  const handleExportExcel = () => {
    const formatted = logs.map((l) => ({
      Item: l.summary,
      Detail: l.details || '',
    }));
    downloadExcelFile(
      [{ sheetName: 'CHANGE_LOG - read first', data: formatted as unknown as Record<string, unknown>[] }],
      'LabelMate_Database_v2_ChangeLog.xlsx'
    );
  };

  const filteredLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return logs.filter((l) => {
      return (
        !q ||
        (l.summary && l.summary.toLowerCase().includes(q)) ||
        (l.details && l.details.toLowerCase().includes(q))
      );
    });
  }, [logs, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in text-xs">
      {/* Top Banner Toolbar */}
      <div
        className="p-5 rounded-2xl border border-white/[0.08] shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ background: 'linear-gradient(135deg, rgba(8,12,28,0.98) 0%, rgba(15,10,32,0.98) 100%)' }}
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[11px] font-mono font-bold">
            <History className="w-3.5 h-3.5" />
            <span>Sheet 1 &bull; CHANGE_LOG - read first</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            Change Log &amp; Release Notes
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#C6EFCE] text-[#006100] border border-[#B8E6C0]">
              {logs.length} Entries
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportExcel}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-300 border border-white/[0.08] hover:border-emerald-500/30 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            title="Export exact Excel sheet matching CHANGE_LOG - read first"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            onClick={handleExportCsv}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-violet-500/10 text-slate-300 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-violet-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleClearLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center gap-3 shadow-lg">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Item title or Detail text..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-white/[0.08] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Change Log Table View */}
      {filteredLogs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-white/[0.06] space-y-3">
          <History className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Change Log Entries</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The change log is currently empty. Import an Excel catalog containing the "CHANGE_LOG - read first" sheet to populate entries.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] shadow-2xl bg-white">
          <table className="w-full text-left text-xs border-collapse font-sans text-slate-800">
            <thead>
              <tr className="bg-[#1F4E79] text-white text-xs font-bold border-b border-[#163857]">
                <th className="py-3 px-4 w-[28%] min-w-[200px] border-r border-[#2C6294]">Item</th>
                <th className="py-3 px-4 w-[72%] min-w-[380px]">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredLogs.map((log, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-blue-50/50 transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                  }`}
                >
                  {/* Item Column */}
                  <td className="py-3.5 px-4 font-semibold text-slate-900 align-top border-r border-slate-200 text-xs leading-snug">
                    {log.summary}
                  </td>

                  {/* Detail Column */}
                  <td className="py-3.5 px-4 text-slate-700 leading-relaxed align-top text-xs font-normal">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
