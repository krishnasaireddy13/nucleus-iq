import React, { useState, useEffect } from 'react';
import { Layers, X, Save, Plus, Tag, Code2, AlertTriangle } from 'lucide-react';
import { getStoredAttributes } from '../../lib/taxonomyStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';

interface EditModuleModalProps {
  isOpen: boolean;
  moduleItem: { code: string; name: string; category: string } | null;
  isNew?: boolean;
  onClose: () => void;
  onSave: (mod: { code: string; name: string; category: string }, previousCode?: string) => void;
  onOpenAssignAttributesForModule?: (moduleCode: string, moduleName?: string) => void;
}

export const EditModuleModal: React.FC<EditModuleModalProps> = ({
  isOpen,
  moduleItem,
  isNew = false,
  onClose,
  onSave,
  onOpenAssignAttributesForModule,
}) => {
  const [formData, setFormData] = useState({
    code: 'LM-M31',
    name: '',
    category: 'Product Identity',
  });

  const [assignedAttributes, setAssignedAttributes] = useState<AttributeTaxonomyItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      if (moduleItem) {
        setFormData({ ...moduleItem });
        const allAttrs = getStoredAttributes();
        setAssignedAttributes(allAttrs.filter(a => a.moduleCode.trim().toUpperCase() === moduleItem.code.trim().toUpperCase()));
      } else {
        setFormData({
          code: 'LM-M31',
          name: '',
          category: 'Product Identity',
        });
        setAssignedAttributes([]);
      }
    }
  }, [isOpen, moduleItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim()) {
      alert('Please fill out Module Code and Name.');
      return;
    }
    onSave(formData, isNew ? undefined : moduleItem?.code);
    onClose();
  };

  const moduleCategories = [
    'Product Identity',
    'Ingredients',
    'Additives',
    'Nutritional Information',
    'Traceability & Legal',
    'Instructions',
    'Claims & Text',
    'Warnings & Claims',
    'Recipe & Standard',
    'Formatting',
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl overflow-hidden">
        
        {/* Fixed Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {isNew ? 'Create Compliance Module' : `Edit Module: ${moduleItem?.code}`}
              </h3>
              <p className="text-xs text-slate-400">
                Cascades module code updates to linked rules &amp; attributes.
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

        {/* Scrollable Form Body */}
        <form id="module-edit-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Module Code <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="e.g. LM-M01 or LM-M31"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white font-mono focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Module Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Front-of-Pack Nutritional Warning Module"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Module Category <span className="text-rose-400">*</span>
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-cyan-500 focus:outline-none cursor-pointer"
            >
              {moduleCategories.map((mc) => (
                <option key={mc} value={mc}>{mc}</option>
              ))}
            </select>
          </div>

          {/* Assigned Attributes Section with Add Button */}
          <div className="pt-3 border-t border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-cyan-400" />
                Assigned Attributes ({assignedAttributes.length})
              </span>
              
              {onOpenAssignAttributesForModule && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAssignAttributesForModule(formData.code, formData.name);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold transition-all cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Assign Existing Attributes</span>
                </button>
              )}
            </div>

            {assignedAttributes.length === 0 ? (
              <div className="p-3 rounded-xl bg-slate-950/70 border border-white/[0.06] text-slate-500 text-center">
                No attributes currently assigned to this module.
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto space-y-1.5 p-1 rounded-xl bg-slate-950/70 border border-white/[0.06]">
                {assignedAttributes.map((attr) => (
                  <div key={attr.id} className="p-2 rounded-lg bg-slate-900 border border-white/[0.04] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-mono font-bold text-emerald-400 text-[11px] shrink-0">{attr.id}</span>
                      <span className="text-slate-300 truncate">{attr.name}</span>
                    </div>
                    <code className="text-[10px] font-mono text-amber-300/80 shrink-0">{attr.datatype}</code>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Fixed Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-slate-950/80 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 font-bold transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="module-edit-form"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isNew ? 'Create Module' : 'Save & Cascade'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
