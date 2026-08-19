import React, { useState, useEffect } from 'react';
import { addOrUpdateModule, getStoredAttributes } from '../../lib/taxonomyStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { LogoSymbol } from '../LogoSymbol';
import {
  Save,
  ArrowLeft,
  Layers,
  AlertTriangle,
  Tag,
  Code2,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react';

interface ModuleEditorPageProps {
  moduleToEdit?: { code: string; name: string; category: string } | null;
  onSaved: (savedMod: { code: string; name: string; category: string }) => void;
  onCancel: () => void;
}

export const ModuleEditorPage: React.FC<ModuleEditorPageProps> = ({
  moduleToEdit,
  onSaved,
  onCancel,
}) => {
  const isEditing = Boolean(moduleToEdit);

  const [code, setCode] = useState('LM-M31');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Product Identity');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [assignedAttributes, setAssignedAttributes] = useState<AttributeTaxonomyItem[]>([]);

  useEffect(() => {
    if (moduleToEdit) {
      setCode(moduleToEdit.code);
      setName(moduleToEdit.name);
      setCategory(moduleToEdit.category || 'Product Identity');
      const allAttrs = getStoredAttributes();
      setAssignedAttributes(allAttrs.filter((a) => a.moduleCode.trim().toUpperCase() === moduleToEdit.code.trim().toUpperCase()));
    }
  }, [moduleToEdit]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      setErrorMessage('Module Code is mandatory (e.g. LM-M01).');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Module Name is mandatory.');
      return;
    }

    const item = {
      code: code.trim(),
      name: name.trim(),
      category,
    };

    addOrUpdateModule(item, moduleToEdit?.code);
    onSaved(item);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs animate-fade-in pb-16">
      {/* Header Banner */}
      <div
        className="relative overflow-hidden p-6 rounded-3xl border border-white/[0.08] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ background: 'linear-gradient(135deg, rgba(8,12,26,0.98) 0%, rgba(6,22,28,0.98) 100%)' }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <button
            type="button"
            onClick={onCancel}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all cursor-pointer"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {isEditing ? 'EDIT COMPLIANCE MODULE' : 'CREATE COMPLIANCE MODULE'}
              </span>
              <span className="text-slate-500 font-mono text-[11px]">Audit Engine Module Registry</span>
            </div>
            <h1 className="text-xl font-black text-white mt-1 flex items-center gap-2">
              <LogoSymbol size="sm" pulse glow />
              {isEditing ? `Edit Module: ${code}` : 'New Regulatory Compliance Module'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 relative z-10">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="relative overflow-hidden flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all hover:-translate-y-0.5 shadow-glow-cyan cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #0891B2, #06B6D4)' }}
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save Changes' : 'Create Module'}</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between animate-modal-pop">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="border-b border-white/[0.06] pb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold text-xs">
              01
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Module Identification & Classification</h3>
              <p className="text-[11px] text-slate-400">Specify unique module code (e.g. LM-M01) and target compliance category.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Module Code <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. LM-M01 or LM-M31"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Audit Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white font-bold focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                {moduleCategories.map((c) => (
                  <option key={c} value={c} className="bg-slate-900">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Module Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Product Identity & Name Verification"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white font-semibold focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Assigned Attributes Summary */}
        {isEditing && (
          <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-cyan-400" />
                Schema Attributes Bound to {code}
              </span>
              <span className="text-[11px] font-mono text-cyan-400 font-bold">
                {assignedAttributes.length} Attributes
              </span>
            </div>

            {assignedAttributes.length === 0 ? (
              <div className="py-4 text-center text-slate-500 text-xs">
                No attributes currently assigned to this module.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {assignedAttributes.map((attr) => (
                  <div
                    key={attr.id}
                    className="p-2 rounded-xl bg-slate-950/80 border border-white/[0.05] flex items-center justify-between gap-2"
                  >
                    <div className="truncate">
                      <span className="font-mono font-bold text-emerald-400 text-xs mr-2">{attr.id}</span>
                      <span className="text-white text-xs font-medium">{attr.name}</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/[0.05] text-slate-300">
                      {attr.datatype}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Save Action */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl font-bold text-xs text-white transition-all shadow-glow-cyan cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #0891B2, #06B6D4)' }}
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save Changes' : 'Create Module'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
