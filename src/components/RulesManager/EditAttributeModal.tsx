import React, { useState, useEffect } from 'react';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { getStoredModules } from '../../lib/taxonomyStorage';
import { Tag, X, Save, ShieldCheck, Code2, AlertTriangle } from 'lucide-react';

interface EditAttributeModalProps {
  isOpen: boolean;
  attribute: AttributeTaxonomyItem | null;
  isNew?: boolean;
  defaultModuleCode?: string;
  onClose: () => void;
  onSave: (attr: AttributeTaxonomyItem, previousId?: string) => void;
}

export const EditAttributeModal: React.FC<EditAttributeModalProps> = ({
  isOpen,
  attribute,
  isNew = false,
  defaultModuleCode,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<AttributeTaxonomyItem>({
    id: 'ATTR-999',
    name: '',
    categoryGroup: 'Product Metadata',
    moduleCode: 'LM-M01',
    description: '',
    jsonPath: 'product_metadata.custom_field',
    datatype: 'string',
    fssaiRef: 'FSS (Labelling & Display) Regs 2020',
  });

  const [modules, setModules] = useState<Record<string, { code: string; name: string; category: string }>>({});

  useEffect(() => {
    if (isOpen) {
      setModules(getStoredModules());
      if (attribute) {
        setFormData({ ...attribute });
      } else {
        setFormData({
          id: `ATTR-${Math.floor(100 + Math.random() * 900)}`,
          name: '',
          categoryGroup: 'Product Metadata',
          moduleCode: defaultModuleCode || 'LM-M01',
          description: '',
          jsonPath: 'product_metadata.custom_attribute',
          datatype: 'string',
          fssaiRef: 'FSS (Labelling & Display) Regs 2020',
        });
      }
    }
  }, [isOpen, attribute, defaultModuleCode]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id.trim() || !formData.name.trim() || !formData.jsonPath.trim()) {
      alert('Please fill out Attribute ID, Name, and JSON Path.');
      return;
    }
    onSave(formData, isNew ? undefined : attribute?.id);
    onClose();
  };

  const categoryGroups = [
    'Product Metadata',
    'Packaging Geometry',
    'Symbols & Logos',
    'Recipe Formulation',
    'Ingredients Panel',
    'Allergens',
    'Nutritional Information',
    'Traceability & Legal',
    'Claims & Text',
    'Formatting Specs',
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-emerald-500/30 shadow-2xl overflow-hidden">
        
        {/* Fixed Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {isNew ? 'Create New Master Attribute' : `Edit Attribute: ${attribute?.id}`}
              </h3>
              <p className="text-xs text-slate-400">
                Changes cascade automatically to all linked rules in the database.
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
        <form id="attribute-edit-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Attribute ID */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Attribute ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                placeholder="e.g. ATTR-001 or ATTR-115"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white font-mono focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            {/* Datatype */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Data Type <span className="text-rose-400">*</span>
              </label>
              <select
                value={formData.datatype}
                onChange={(e) => setFormData({ ...formData, datatype: e.target.value as any })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white font-mono focus:border-emerald-500 focus:outline-none cursor-pointer"
              >
                <option value="string">String (Text)</option>
                <option value="number">Number (Float / Integer)</option>
                <option value="boolean">Boolean (True / False)</option>
                <option value="array">Array (List)</option>
                <option value="object">Object (JSON Tree)</option>
              </select>
            </div>
          </div>

          {/* Attribute Name */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Attribute Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Product Name or Added Sugars (g)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category Group */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Category Group <span className="text-rose-400">*</span>
              </label>
              <select
                value={formData.categoryGroup}
                onChange={(e) => setFormData({ ...formData, categoryGroup: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-emerald-500 focus:outline-none cursor-pointer"
              >
                {categoryGroups.map((cg) => (
                  <option key={cg} value={cg}>{cg}</option>
                ))}
              </select>
            </div>

            {/* Compliance Module */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Compliance Module <span className="text-rose-400">*</span>
              </label>
              <select
                value={formData.moduleCode}
                onChange={(e) => setFormData({ ...formData, moduleCode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white font-mono focus:border-emerald-500 focus:outline-none cursor-pointer"
              >
                {Object.values(modules).map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* JSON Payload Path */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              JSON Path (Target Field in Product Payload) <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.jsonPath}
              onChange={(e) => setFormData({ ...formData, jsonPath: e.target.value })}
              placeholder="e.g. product_metadata.product_name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-amber-300 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          {/* FSSAI Statutory Reference */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              FSSAI Statutory Reference / Regulation Clause
            </label>
            <input
              type="text"
              value={formData.fssaiRef}
              onChange={(e) => setFormData({ ...formData, fssaiRef: e.target.value })}
              placeholder="e.g. FSS (Labelling & Display) Regs 2020 – Reg. 5(1)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Description &amp; Regulatory Purpose
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain how this attribute is audited under FSSAI regulations..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.1] text-white leading-relaxed focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Cascade Alert Info */}
          {!isNew && (
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-amber-300 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Cascade Notification:</strong> Renaming or updating this attribute ID or JSON path will automatically propagate to all rules in the database that audit this attribute.
              </p>
            </div>
          )}
        </form>

        {/* Fixed Footer with Save & Cancel Actions */}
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
            form="attribute-edit-form"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold transition-all shadow-glow-emerald cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isNew ? 'Create Attribute' : 'Save & Cascade Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
