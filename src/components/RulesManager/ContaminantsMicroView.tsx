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
  ShieldAlert,
  Download,
} from 'lucide-react';
import { downloadCsvFile } from '../../lib/dataExporter';

export interface ContaminantMicroItem {
  index: number;
  contaminantParameter: string;
  hazardClass: string;
  foodCommodityScope: string;
  statutoryThresholdLimit: string;
  statutoryRegulationReference: string;
  safetySeverity: string;
  verificationStatus: string;
}

interface ContaminantsMicroViewProps {
  contaminants: ContaminantMicroItem[];
  onSaveContaminants?: (updated: ContaminantMicroItem[]) => void;
}

export const ContaminantsMicroView: React.FC<ContaminantsMicroViewProps> = ({
  contaminants: initialContaminants,
  onSaveContaminants,
}) => {
  const [contaminants, setContaminants] = useState<ContaminantMicroItem[]>(initialContaminants || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [hazardFilter, setHazardFilter] = useState('ALL');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<ContaminantMicroItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newContaminant, setNewContaminant] = useState<ContaminantMicroItem>({
    index: 0,
    contaminantParameter: '',
    hazardClass: 'Heavy Metal',
    foodCommodityScope: 'ALL',
    statutoryThresholdLimit: 'max 0.01 mg/kg',
    statutoryRegulationReference: 'FSS (Contaminants, Toxins and Residues) Regs',
    safetySeverity: 'CRITICAL',
    verificationStatus: 'VERIFIED',
  });

  React.useEffect(() => {
    setContaminants(initialContaminants || []);
  }, [initialContaminants]);

  const filteredContaminants = contaminants.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.contaminantParameter.toLowerCase().includes(q) ||
      c.hazardClass.toLowerCase().includes(q) ||
      c.foodCommodityScope.toLowerCase().includes(q) ||
      c.statutoryThresholdLimit.toLowerCase().includes(q) ||
      c.statutoryRegulationReference.toLowerCase().includes(q);

    const matchesHazard =
      hazardFilter === 'ALL' || c.hazardClass.toLowerCase().includes(hazardFilter.toLowerCase());

    return matchesSearch && matchesHazard;
  });

  const handleStartEdit = (item: ContaminantMicroItem) => {
    setEditingIndex(item.index);
    setEditFormData({ ...item });
  };

  const handleSaveEdit = () => {
    if (!editFormData) return;
    const updated = contaminants.map((c) => (c.index === editFormData.index ? editFormData : c));
    setContaminants(updated);
    if (onSaveContaminants) onSaveContaminants(updated);
    setEditingIndex(null);
    setEditFormData(null);
  };

  const handleDelete = (index: number) => {
    if (confirm('Are you sure you want to delete this contaminant criterion?')) {
      const updated = contaminants.filter((c) => c.index !== index);
      setContaminants(updated);
      if (onSaveContaminants) onSaveContaminants(updated);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: ContaminantMicroItem = {
      ...newContaminant,
      index: contaminants.length > 0 ? Math.max(...contaminants.map((c) => c.index)) + 1 : 1,
    };
    const updated = [newItem, ...contaminants];
    setContaminants(updated);
    if (onSaveContaminants) onSaveContaminants(updated);
    setIsAddModalOpen(false);
    setNewContaminant({
      index: 0,
      contaminantParameter: '',
      hazardClass: 'Heavy Metal',
      foodCommodityScope: 'ALL',
      statutoryThresholdLimit: 'max 0.01 mg/kg',
      statutoryRegulationReference: 'FSS (Contaminants, Toxins and Residues) Regs',
      safetySeverity: 'CRITICAL',
      verificationStatus: 'VERIFIED',
    });
  };

  const handleExportCsv = () => {
    const formatted = contaminants.map((c) => ({
      Index: c.index,
      Contaminant_Parameter: c.contaminantParameter,
      Hazard_Class: c.hazardClass,
      Food_Commodity_Scope: c.foodCommodityScope,
      Statutory_Threshold_Limit: c.statutoryThresholdLimit,
      Statutory_Regulation_Reference: c.statutoryRegulationReference,
      Safety_Severity: c.safetySeverity,
      Verification_Status: c.verificationStatus,
    }));
    downloadCsvFile(formatted, 'Contaminants_Residues_Micro.csv');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header Toolbar */}
      <div className="p-4 rounded-2xl glass-card border border-white/[0.06] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <span>Contaminants, Chemical Residues &amp; Microbiological Criteria</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-red-500/20 text-red-300 font-bold">
                {contaminants.length} Thresholds
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Statutory ceiling tolerances for Heavy Metals (Pb, As, Cd, Hg), Mycotoxins, Pesticides, Antibiotics, and Pathogens.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-xs font-bold text-slate-300 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-red-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-xs font-bold text-white shadow-glow-red transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Threshold</span>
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
            placeholder="Search by contaminant, hazard type, commodity scope, or regulation..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500/50"
          />
        </div>
        <select
          value={hazardFilter}
          onChange={(e) => setHazardFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs font-semibold text-red-300 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Hazard Classes</option>
          <option value="Heavy Metal">Heavy Metals (Lead, Arsenic, Cadmium)</option>
          <option value="Mycotoxin">Mycotoxins (Aflatoxin, Ochratoxin)</option>
          <option value="Residue">Chemical Residues (ETO, Sudan, Antibiotics)</option>
          <option value="Bacteria">Pathogenic Microorganisms (Salmonella, Listeria)</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] glass-card shadow-2xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950/90 border-b border-white/[0.08] text-slate-400 font-bold text-[11px]">
              <th className="py-3 px-3 whitespace-nowrap">Contaminant / Parameter</th>
              <th className="py-3 px-3 whitespace-nowrap">Hazard Class</th>
              <th className="py-3 px-3 min-w-[200px]">Food Commodity Scope</th>
              <th className="py-3 px-3 min-w-[160px]">Statutory Threshold Limit</th>
              <th className="py-3 px-3 min-w-[220px]">Statutory Regulation Reference</th>
              <th className="py-3 px-3 whitespace-nowrap">Safety Severity</th>
              <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filteredContaminants.map((item) => {
              const isEditing = editingIndex === item.index;

              if (isEditing && editFormData) {
                return (
                  <tr key={item.index} className="bg-red-950/20 border-y border-red-500/30">
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.contaminantParameter}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, contaminantParameter: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-red-500 text-red-300 font-bold text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.hazardClass}
                        onChange={(e) => setEditFormData({ ...editFormData, hazardClass: e.target.value })}
                        className="w-full p-1.5 rounded bg-slate-900 border border-red-500 text-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.foodCommodityScope}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, foodCommodityScope: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-red-500 text-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.statutoryThresholdLimit}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, statutoryThresholdLimit: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-red-500 text-emerald-300 font-bold text-xs font-mono"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.statutoryRegulationReference}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, statutoryRegulationReference: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-red-500 text-slate-300 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={editFormData.safetySeverity}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, safetySeverity: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-red-500 text-red-300 text-xs font-bold"
                      >
                        <option value="CRITICAL">CRITICAL</option>
                        <option value="MAJOR">MAJOR</option>
                      </select>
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
                <tr key={item.index} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-3 font-bold text-white text-xs">{item.contaminantParameter}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 font-bold text-[10px]">
                      {item.hazardClass}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{item.foodCommodityScope}</td>
                  <td className="py-3 px-3 font-bold text-red-400 font-mono text-xs">
                    {item.statutoryThresholdLimit}
                  </td>
                  <td className="py-3 px-3 text-slate-400 text-[11px] max-w-xs truncate" title={item.statutoryRegulationReference}>
                    {item.statutoryRegulationReference}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-300 border border-red-500/20 font-bold text-[10px]">
                      {item.safetySeverity}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-red-300 transition-all cursor-pointer"
                        title="Edit Threshold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.index)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
                        title="Delete Threshold"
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
              <Plus className="w-5 h-5 text-red-400" />
              <span>Add Contaminant / Residue Threshold</span>
            </h3>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Contaminant Name</label>
                  <input
                    type="text"
                    required
                    value={newContaminant.contaminantParameter}
                    onChange={(e) =>
                      setNewContaminant({ ...newContaminant, contaminantParameter: e.target.value })
                    }
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Hazard Class</label>
                  <input
                    type="text"
                    required
                    value={newContaminant.hazardClass}
                    onChange={(e) => setNewContaminant({ ...newContaminant, hazardClass: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Food Commodity Scope</label>
                  <input
                    type="text"
                    required
                    value={newContaminant.foodCommodityScope}
                    onChange={(e) =>
                      setNewContaminant({ ...newContaminant, foodCommodityScope: e.target.value })
                    }
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Statutory Ceiling Limit</label>
                  <input
                    type="text"
                    required
                    value={newContaminant.statutoryThresholdLimit}
                    onChange={(e) =>
                      setNewContaminant({ ...newContaminant, statutoryThresholdLimit: e.target.value })
                    }
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Statutory Regulation Reference</label>
                <input
                  type="text"
                  required
                  value={newContaminant.statutoryRegulationReference}
                  onChange={(e) =>
                    setNewContaminant({ ...newContaminant, statutoryRegulationReference: e.target.value })
                  }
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
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white cursor-pointer"
                >
                  Save Threshold
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
