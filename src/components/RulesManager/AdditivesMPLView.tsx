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
  FlaskConical,
  Download,
} from 'lucide-react';
import { downloadCsvFile } from '../../lib/dataExporter';

export interface AdditiveMPLItem {
  index: number;
  insNumber: string;
  additiveName: string;
  functionalClass: string;
  permittedFoodCategories: string;
  maximumPermissibleLimitPPM: string;
  fssaiStatutorySchedule: string;
  verificationStatus: string;
}

interface AdditivesMPLViewProps {
  additives: AdditiveMPLItem[];
  onSaveAdditives?: (updated: AdditiveMPLItem[]) => void;
}

export const AdditivesMPLView: React.FC<AdditivesMPLViewProps> = ({
  additives: initialAdditives,
  onSaveAdditives,
}) => {
  const [additives, setAdditives] = useState<AdditiveMPLItem[]>(initialAdditives || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<AdditiveMPLItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAdditive, setNewAdditive] = useState<AdditiveMPLItem>({
    index: 0,
    insNumber: 'INS ',
    additiveName: '',
    functionalClass: 'Preservative',
    permittedFoodCategories: 'ALL',
    maximumPermissibleLimitPPM: 'GMP',
    fssaiStatutorySchedule: 'Schedule I - Table 1',
    verificationStatus: 'VERIFIED',
  });

  React.useEffect(() => {
    setAdditives(initialAdditives || []);
  }, [initialAdditives]);

  const filteredAdditives = additives.filter((a) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      a.insNumber.toLowerCase().includes(q) ||
      a.additiveName.toLowerCase().includes(q) ||
      a.functionalClass.toLowerCase().includes(q) ||
      a.permittedFoodCategories.toLowerCase().includes(q) ||
      a.maximumPermissibleLimitPPM.toLowerCase().includes(q)
    );
  });

  const handleStartEdit = (item: AdditiveMPLItem) => {
    setEditingIndex(item.index);
    setEditFormData({ ...item });
  };

  const handleSaveEdit = () => {
    if (!editFormData) return;
    const updated = additives.map((a) => (a.index === editFormData.index ? editFormData : a));
    setAdditives(updated);
    if (onSaveAdditives) onSaveAdditives(updated);
    setEditingIndex(null);
    setEditFormData(null);
  };

  const handleDelete = (index: number) => {
    if (confirm('Are you sure you want to delete this additive limit?')) {
      const updated = additives.filter((a) => a.index !== index);
      setAdditives(updated);
      if (onSaveAdditives) onSaveAdditives(updated);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: AdditiveMPLItem = {
      ...newAdditive,
      index: additives.length > 0 ? Math.max(...additives.map((a) => a.index)) + 1 : 1,
    };
    const updated = [newItem, ...additives];
    setAdditives(updated);
    if (onSaveAdditives) onSaveAdditives(updated);
    setIsAddModalOpen(false);
    setNewAdditive({
      index: 0,
      insNumber: 'INS ',
      additiveName: '',
      functionalClass: 'Preservative',
      permittedFoodCategories: 'ALL',
      maximumPermissibleLimitPPM: 'GMP',
      fssaiStatutorySchedule: 'Schedule I - Table 1',
      verificationStatus: 'VERIFIED',
    });
  };

  const handleExportCsv = () => {
    const formatted = additives.map((a) => ({
      Index: a.index,
      INS_Number: a.insNumber,
      Additive_Name: a.additiveName,
      Functional_Class: a.functionalClass,
      Permitted_Food_Categories: a.permittedFoodCategories,
      Maximum_Permissible_Limit_PPM: a.maximumPermissibleLimitPPM,
      FSSAI_Statutory_Schedule: a.fssaiStatutorySchedule,
      Verification_Status: a.verificationStatus,
    }));
    downloadCsvFile(formatted, 'Additive_MPL_Master.csv');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header Toolbar */}
      <div className="p-4 rounded-2xl glass-card border border-white/[0.06] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <span>Positive Additive Lists &amp; Maximum Permissible Limits (MPL)</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-amber-500/20 text-amber-300 font-bold">
                {additives.length} INS Schedules
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              FSSAI Food Additives Schedule I &amp; II: Positive lists, INS codes, functional classes, and PPM caps.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-xs font-bold text-slate-300 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-xs font-bold text-white shadow-glow-amber transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Additive Limit</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3.5 rounded-2xl glass-card border border-white/[0.06]">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by INS number, additive name, functional class, or limit..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] glass-card shadow-2xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950/90 border-b border-white/[0.08] text-slate-400 font-bold text-[11px]">
              <th className="py-3 px-3 whitespace-nowrap">INS Number</th>
              <th className="py-3 px-3 min-w-[180px]">Additive Name</th>
              <th className="py-3 px-3 min-w-[160px]">Functional Class</th>
              <th className="py-3 px-3 min-w-[200px]">Permitted Food Categories</th>
              <th className="py-3 px-3 min-w-[160px]">Max Permissible Limit (MPL)</th>
              <th className="py-3 px-3 min-w-[180px]">Statutory Schedule</th>
              <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filteredAdditives.map((item) => {
              const isEditing = editingIndex === item.index;

              if (isEditing && editFormData) {
                return (
                  <tr key={item.index} className="bg-amber-950/20 border-y border-amber-500/30">
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.insNumber}
                        onChange={(e) => setEditFormData({ ...editFormData, insNumber: e.target.value })}
                        className="w-24 p-1.5 rounded bg-slate-900 border border-amber-500 text-amber-300 font-mono text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.additiveName}
                        onChange={(e) => setEditFormData({ ...editFormData, additiveName: e.target.value })}
                        className="w-full p-1.5 rounded bg-slate-900 border border-amber-500 text-white text-xs font-bold"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.functionalClass}
                        onChange={(e) => setEditFormData({ ...editFormData, functionalClass: e.target.value })}
                        className="w-full p-1.5 rounded bg-slate-900 border border-amber-500 text-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.permittedFoodCategories}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, permittedFoodCategories: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-amber-500 text-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.maximumPermissibleLimitPPM}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, maximumPermissibleLimitPPM: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-amber-500 text-emerald-300 font-bold text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editFormData.fssaiStatutorySchedule}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, fssaiStatutorySchedule: e.target.value })
                        }
                        className="w-full p-1.5 rounded bg-slate-900 border border-amber-500 text-slate-300 text-xs"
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
                <tr key={item.index} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-3 font-mono">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold text-[11px]">
                      {item.insNumber}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-white text-xs">{item.additiveName}</td>
                  <td className="py-3 px-3 text-slate-300">{item.functionalClass}</td>
                  <td className="py-3 px-3 text-slate-300 max-w-xs truncate" title={item.permittedFoodCategories}>
                    {item.permittedFoodCategories}
                  </td>
                  <td className="py-3 px-3 font-bold text-emerald-400 font-mono text-xs">
                    {item.maximumPermissibleLimitPPM}
                  </td>
                  <td className="py-3 px-3 text-slate-400 text-[11px]">{item.fssaiStatutorySchedule}</td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-amber-300 transition-all cursor-pointer"
                        title="Edit Additive Limit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.index)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
                        title="Delete Additive Limit"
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
              <Plus className="w-5 h-5 text-amber-400" />
              <span>Add Additive Positive List Schedule</span>
            </h3>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">INS Number</label>
                  <input
                    type="text"
                    required
                    value={newAdditive.insNumber}
                    onChange={(e) => setNewAdditive({ ...newAdditive, insNumber: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Additive Name</label>
                  <input
                    type="text"
                    required
                    value={newAdditive.additiveName}
                    onChange={(e) => setNewAdditive({ ...newAdditive, additiveName: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Functional Class</label>
                  <input
                    type="text"
                    required
                    value={newAdditive.functionalClass}
                    onChange={(e) => setNewAdditive({ ...newAdditive, functionalClass: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Max Permissible Limit</label>
                  <input
                    type="text"
                    required
                    value={newAdditive.maximumPermissibleLimitPPM}
                    onChange={(e) =>
                      setNewAdditive({ ...newAdditive, maximumPermissibleLimitPPM: e.target.value })
                    }
                    className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Permitted Food Categories</label>
                <input
                  type="text"
                  required
                  value={newAdditive.permittedFoodCategories}
                  onChange={(e) =>
                    setNewAdditive({ ...newAdditive, permittedFoodCategories: e.target.value })
                  }
                  className="w-full p-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">FSSAI Statutory Schedule</label>
                <input
                  type="text"
                  required
                  value={newAdditive.fssaiStatutorySchedule}
                  onChange={(e) =>
                    setNewAdditive({ ...newAdditive, fssaiStatutorySchedule: e.target.value })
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
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer"
                >
                  Save Additive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
