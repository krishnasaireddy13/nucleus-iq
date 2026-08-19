import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Filter,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  ShieldCheck,
  Tag,
  BookOpen,
  ArrowUpDown,
  Download,
} from 'lucide-react';
import { downloadCsvFile, downloadJsonFile } from '../../lib/dataExporter';

export interface CommodityStandardItem {
  index: number;
  fcsCode: string;
  commodityName: string;
  governingAuthority: string;
  primaryParameter: string;
  primaryFloorCeilingLimit: string;
  secondaryParameter: string;
  secondaryFloorCeilingLimit: string;
  statutoryRegulationReference: string;
  verificationStatus: string;
}

interface CommodityStandardsViewProps {
  standards: CommodityStandardItem[];
  onSaveStandards?: (updated: CommodityStandardItem[]) => void;
}

export const CommodityStandardsView: React.FC<CommodityStandardsViewProps> = ({
  standards: initialStandards,
  onSaveStandards,
}) => {
  const [standards, setStandards] = useState<CommodityStandardItem[]>(initialStandards || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [authorityFilter, setAuthorityFilter] = useState('ALL');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<CommodityStandardItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStandard, setNewStandard] = useState<CommodityStandardItem>({
    index: 0,
    fcsCode: '01.1',
    commodityName: '',
    governingAuthority: 'FSSAI',
    primaryParameter: '',
    primaryFloorCeilingLimit: '',
    secondaryParameter: '',
    secondaryFloorCeilingLimit: '',
    statutoryRegulationReference: '',
    verificationStatus: 'VERIFIED',
  });

  React.useEffect(() => {
    setStandards(initialStandards || []);
  }, [initialStandards]);

  const filteredStandards = standards.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.commodityName.toLowerCase().includes(q) ||
      s.fcsCode.toLowerCase().includes(q) ||
      s.primaryParameter.toLowerCase().includes(q) ||
      s.governingAuthority.toLowerCase().includes(q) ||
      s.statutoryRegulationReference.toLowerCase().includes(q);

    const matchesAuth =
      authorityFilter === 'ALL' || s.governingAuthority.toLowerCase().includes(authorityFilter.toLowerCase());

    return matchesSearch && matchesAuth;
  });

  const handleStartEdit = (std: CommodityStandardItem) => {
    setEditingIndex(std.index);
    setEditFormData({ ...std });
  };

  const handleSaveEdit = () => {
    if (!editFormData) return;
    const updated = standards.map((s) => (s.index === editFormData.index ? editFormData : s));
    setStandards(updated);
    if (onSaveStandards) onSaveStandards(updated);
    setEditingIndex(null);
    setEditFormData(null);
  };

  const handleDelete = (index: number) => {
    if (confirm('Are you sure you want to delete this commodity standard?')) {
      const updated = standards.filter((s) => s.index !== index);
      setStandards(updated);
      if (onSaveStandards) onSaveStandards(updated);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: CommodityStandardItem = {
      ...newStandard,
      index: standards.length > 0 ? Math.max(...standards.map((s) => s.index)) + 1 : 1,
    };
    const updated = [newItem, ...standards];
    setStandards(updated);
    if (onSaveStandards) onSaveStandards(updated);
    setIsAddModalOpen(false);
    setNewStandard({
      index: 0,
      fcsCode: '01.1',
      commodityName: '',
      governingAuthority: 'FSSAI',
      primaryParameter: '',
      primaryFloorCeilingLimit: '',
      secondaryParameter: '',
      secondaryFloorCeilingLimit: '',
      statutoryRegulationReference: '',
      verificationStatus: 'VERIFIED',
    });
  };

  const handleExportCsv = () => {
    const formatted = standards.map((s) => ({
      Index: s.index,
      FCS_Category_Code: s.fcsCode,
      Commodity_Name: s.commodityName,
      Governing_Authority: s.governingAuthority,
      Primary_Parameter: s.primaryParameter,
      Primary_Floor_Ceiling_Limit: s.primaryFloorCeilingLimit,
      Secondary_Parameter: s.secondaryParameter,
      Secondary_Floor_Ceiling_Limit: s.secondaryFloorCeilingLimit,
      Statutory_Regulation_Reference: s.statutoryRegulationReference,
      Verification_Status: s.verificationStatus,
    }));
    downloadCsvFile(formatted, 'Commodity_Standards_Master.csv');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header Toolbar */}
      <div className="p-4 rounded-2xl glass-card border border-white/[0.06] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <span>Commodity Physical-Chemical Standards Master</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-cyan-500/20 text-cyan-300 font-bold">
                {standards.length} Standards
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Statutory Floor &amp; Ceiling composition thresholds across dairy, oils, cereals, spices, and beverages.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-xs font-bold text-slate-300 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-xs font-bold text-white shadow-glow-cyan transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Standard</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-3.5 rounded-2xl glass-card border border-white/[0.06] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by commodity name, FCS code, parameter, or authority..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <select
          value={authorityFilter}
          onChange={(e) => setAuthorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs font-semibold text-cyan-300 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Governing Authorities</option>
          <option value="FSSAI">FSSAI</option>
          <option value="AGMARK">AGMARK</option>
          <option value="BIS">BIS</option>
          <option value="Spices Board">Spices Board</option>
          <option value="APEDA">APEDA</option>
          <option value="EIC">EIC / MPEDA</option>
          <option value="CDB">Coconut Development Board</option>
        </select>
      </div>

      {/* Standards Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] glass-card shadow-2xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950/90 border-b border-white/[0.08] text-slate-400 font-bold text-[11px]">
              <th className="py-3 px-3 whitespace-nowrap">FCS Code</th>
              <th className="py-3 px-3 min-w-[180px]">Commodity Name</th>
              <th className="py-3 px-3 whitespace-nowrap">Authority</th>
              <th className="py-3 px-3 min-w-[160px]">Primary Parameter</th>
              <th className="py-3 px-3 min-w-[140px]">Primary Floor / Ceiling</th>
              <th className="py-3 px-3 min-w-[160px]">Secondary Parameter</th>
              <th className="py-3 px-3 min-w-[140px]">Secondary Floor / Ceiling</th>
              <th className="py-3 px-3 min-w-[200px]">Statutory Regulation</th>
              <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filteredStandards.map((std) => {
              const isEditing = editingIndex === std.index;

              if (isEditing && editFormData) {
                return (
                  <tr key={std.index} className="bg-cyan-950/20 border-y border-cyan-500/30">
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.fcsCode}
                        onChange={(e) => setEditFormData({ ...editFormData, fcsCode: e.target.value })}
                        className="w-20 p-1.5 rounded bg-slate-900 border border-cyan-500 text-cyan-300 font-mono text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.commodityName}
                        onChange={(e) => setEditFormData({ ...editFormData, commodityName: e.target.value })}
                        className="w-full p-1.5 rounded bg-slate-900 border border-cyan-500 text-white text-xs font-bold"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.governingAuthority}
                        onChange={(e) => setEditFormData({ ...editFormData, governingAuthority: e.target.value })}
                        className="w-24 p-1.5 rounded bg-slate-900 border border-cyan-500 text-purple-300 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.primaryParameter}
                        onChange={(e) => setEditFormData({ ...editFormData, primaryParameter: e.target.value })}
                        className="w-full p-1.5 rounded bg-slate-900 border border-cyan-500 text-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.primaryFloorCeilingLimit}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, primaryFloorCeilingLimit: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-cyan-500 text-emerald-300 font-bold text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.secondaryParameter}
                        onChange={(e) => setEditFormData({ ...editFormData, secondaryParameter: e.target.value })}
                        className="w-full p-1.5 rounded bg-slate-900 border border-cyan-500 text-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.secondaryFloorCeilingLimit}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, secondaryFloorCeilingLimit: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-cyan-500 text-emerald-300 font-bold text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.statutoryRegulationReference}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, statutoryRegulationReference: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-cyan-500 text-slate-300 text-xs"
                      />
                    </td>
                    <td className="p-2 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={handleSaveEdit}
                          className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingIndex(null);
                            setEditFormData(null);
                          }}
                          className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={std.index} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-3 font-mono">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-bold text-[11px]">
                      {std.fcsCode}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-white text-xs">{std.commodityName}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 font-bold text-[10px]">
                      {std.governingAuthority}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{std.primaryParameter}</td>
                  <td className="py-3 px-3 font-bold text-emerald-400 font-mono text-xs">
                    {std.primaryFloorCeilingLimit}
                  </td>
                  <td className="py-3 px-3 text-slate-300">{std.secondaryParameter || '—'}</td>
                  <td className="py-3 px-3 font-bold text-emerald-400 font-mono text-xs">
                    {std.secondaryFloorCeilingLimit || '—'}
                  </td>
                  <td className="py-3 px-3 text-slate-400 text-[11px] max-w-xs truncate" title={std.statutoryRegulationReference}>
                    {std.statutoryRegulationReference}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleStartEdit(std)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-cyan-300 transition-all cursor-pointer"
                        title="Edit Standard"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(std.index)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
                        title="Delete Standard"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="p-6 rounded-2xl bg-slate-900 border border-white/[0.1] max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              <span>Add Statutory Commodity Standard</span>
            </h3>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">FCS Category Code</label>
                  <input
                    type="text"
                    required
                    value={newStandard.fcsCode}
                    onChange={(e) => setNewStandard({ ...newStandard, fcsCode: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Governing Authority</label>
                  <input
                    type="text"
                    required
                    value={newStandard.governingAuthority}
                    onChange={(e) => setNewStandard({ ...newStandard, governingAuthority: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Commodity Specific Name</label>
                <input
                  type="text"
                  required
                  value={newStandard.commodityName}
                  onChange={(e) => setNewStandard({ ...newStandard, commodityName: e.target.value })}
                  className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Primary Parameter</label>
                  <input
                    type="text"
                    required
                    value={newStandard.primaryParameter}
                    onChange={(e) => setNewStandard({ ...newStandard, primaryParameter: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Primary Floor/Ceiling Limit</label>
                  <input
                    type="text"
                    required
                    value={newStandard.primaryFloorCeilingLimit}
                    onChange={(e) => setNewStandard({ ...newStandard, primaryFloorCeilingLimit: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Statutory Regulation Reference</label>
                <input
                  type="text"
                  required
                  value={newStandard.statutoryRegulationReference}
                  onChange={(e) => setNewStandard({ ...newStandard, statutoryRegulationReference: e.target.value })}
                  className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white cursor-pointer"
                >
                  Save Standard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
