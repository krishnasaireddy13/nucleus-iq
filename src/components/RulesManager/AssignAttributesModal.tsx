import React, { useState, useEffect, useMemo } from 'react';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { getStoredAttributes, saveStoredAttributes } from '../../lib/taxonomyStorage';
import { Tag, X, Save, Search, Check, Plus, Layers, CheckSquare, Square, Filter } from 'lucide-react';

interface AssignAttributesModalProps {
  isOpen: boolean;
  moduleCode: string;
  moduleName?: string;
  onClose: () => void;
  onAssigned: (updatedCount: number) => void;
  onCreateNew?: (moduleCode: string) => void;
}

export const AssignAttributesModal: React.FC<AssignAttributesModalProps> = ({
  isOpen,
  moduleCode,
  moduleName,
  onClose,
  onAssigned,
  onCreateNew,
}) => {
  const [allAttributes, setAllAttributes] = useState<AttributeTaxonomyItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('ALL');

  useEffect(() => {
    if (isOpen && moduleCode) {
      const attrs = getStoredAttributes();
      setAllAttributes(attrs);

      // Find all attributes currently belonging to this module
      const currentlyAssigned = new Set<string>();
      attrs.forEach((a) => {
        if (a.moduleCode.trim().toUpperCase() === moduleCode.trim().toUpperCase()) {
          currentlyAssigned.add(a.id);
        }
      });
      setSelectedIds(currentlyAssigned);
      setSearchQuery('');
      setSelectedGroup('ALL');
    }
  }, [isOpen, moduleCode]);

  // Distinct groups
  const groups = useMemo(() => {
    const set = new Set<string>();
    allAttributes.forEach(a => set.add(a.categoryGroup));
    return Array.from(set).sort();
  }, [allAttributes]);

  // Filtered attributes
  const filteredAttributes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allAttributes.filter((a) => {
      const matchesSearch =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.jsonPath.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.moduleCode.toLowerCase().includes(q);

      const matchesGroup = selectedGroup === 'ALL' || a.categoryGroup === selectedGroup;

      return matchesSearch && matchesGroup;
    });
  }, [allAttributes, searchQuery, selectedGroup]);

  if (!isOpen) return null;

  const toggleAttribute = (attrId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(attrId)) {
        next.delete(attrId);
      } else {
        next.add(attrId);
      }
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredAttributes.forEach((a) => next.add(a.id));
      return next;
    });
  };

  const handleDeselectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredAttributes.forEach((a) => next.delete(a.id));
      return next;
    });
  };

  const handleSave = () => {
    const cleanModuleCode = moduleCode.trim().toUpperCase();
    let changeCount = 0;

    const updated = allAttributes.map((a) => {
      const isSelected = selectedIds.has(a.id);
      const isCurrentModule = a.moduleCode.trim().toUpperCase() === cleanModuleCode;

      if (isSelected && !isCurrentModule) {
        changeCount++;
        return { ...a, moduleCode: cleanModuleCode };
      } else if (!isSelected && isCurrentModule) {
        changeCount++;
        return { ...a, moduleCode: 'LM-M01' }; // Fallback to M01 if unassigned
      }
      return a;
    });

    saveStoredAttributes(updated);
    onAssigned(selectedIds.size);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl overflow-hidden text-xs">
        
        {/* Fixed Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                Assign Existing Attributes to <span className="font-mono text-cyan-300">{moduleCode}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {moduleName || 'Compliance Module'} &bull; Pick from {allAttributes.length} master schema attributes.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-white/[0.06] bg-slate-950/60 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search existing attributes by ID, name, or JSON path..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-white/[0.08] text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-white/[0.08] text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="ALL">All Category Groups ({groups.length})</option>
            {groups.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleSelectAllVisible}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 font-semibold cursor-pointer text-[11px]"
            >
              Select All
            </button>
            <button
              onClick={handleDeselectAllVisible}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 font-semibold cursor-pointer text-[11px]"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Scrollable Attribute Checkbox List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1 max-h-[55vh]">
          {filteredAttributes.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No matching attributes found for "{searchQuery}".
            </div>
          ) : (
            filteredAttributes.map((attr) => {
              const isChecked = selectedIds.has(attr.id);
              const isAlreadyOther = attr.moduleCode.trim().toUpperCase() !== moduleCode.trim().toUpperCase();

              return (
                <div
                  key={attr.id}
                  onClick={() => toggleAttribute(attr.id)}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
                    isChecked
                      ? 'bg-cyan-500/10 border-cyan-500/40 shadow-sm'
                      : 'bg-slate-950/60 border-white/[0.06] hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                      isChecked
                        ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                        : 'border-white/[0.2] bg-slate-900'
                    }`}>
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-emerald-400 text-xs">{attr.id}</span>
                        <span className="font-bold text-white text-xs">{attr.name}</span>
                        <span className="px-2 py-0.2 rounded text-[10px] font-mono bg-white/[0.05] text-slate-300">
                          {attr.categoryGroup}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5" title={attr.jsonPath}>
                        <code className="text-amber-300/80 font-mono text-[10.5px]">{attr.jsonPath}</code> &bull; {attr.description}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2">
                    {isAlreadyOther && !isChecked && (
                      <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                        Currently: {attr.moduleCode}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/[0.05] text-cyan-300 border border-white/[0.08]">
                      {attr.datatype}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Fixed Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-slate-950/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-slate-300 font-semibold">
              <strong className="text-cyan-400 font-mono text-sm">{selectedIds.size}</strong> attributes selected for {moduleCode}
            </span>

            {onCreateNew && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCreateNew(moduleCode);
                }}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
              >
                + Create brand new attribute instead
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save &amp; Link Selected</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
