import React, { useState, useEffect } from 'react';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { addOrUpdateAttribute, getStoredModules } from '../../lib/taxonomyStorage';
import { LogoSymbol } from '../LogoSymbol';
import {
  Save,
  ArrowLeft,
  Tag,
  AlertTriangle,
  Code2,
  Layers,
  ShieldCheck,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react';

interface AttributeEditorPageProps {
  attributeToEdit?: AttributeTaxonomyItem | null;
  onSaved: (savedAttr: AttributeTaxonomyItem) => void;
  onCancel: () => void;
}

export const AttributeEditorPage: React.FC<AttributeEditorPageProps> = ({
  attributeToEdit,
  onSaved,
  onCancel,
}) => {
  const isEditing = Boolean(attributeToEdit);
  const defaultSuffix = Math.floor(100 + Math.random() * 900);

  const [id, setId] = useState(`ATTR-${defaultSuffix}`);
  const [name, setName] = useState('');
  const [categoryGroup, setCategoryGroup] = useState('Product Metadata');
  const [moduleCode, setModuleCode] = useState('LM-M01');
  const [datatype, setDatatype] = useState<AttributeTaxonomyItem['datatype']>('string');
  const [jsonPath, setJsonPath] = useState('product_metadata.custom_field');
  const [description, setDescription] = useState('');
  const [fssaiRef, setFssaiRef] = useState('FSS (Labelling & Display) Regulations 2020');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [modulesMap, setModulesMap] = useState<Record<string, { code: string; name: string; category: string }>>({});

  useEffect(() => {
    setModulesMap(getStoredModules());
    if (attributeToEdit) {
      setId(attributeToEdit.id);
      setName(attributeToEdit.name);
      setCategoryGroup(attributeToEdit.categoryGroup || 'Product Metadata');
      setModuleCode(attributeToEdit.moduleCode || 'LM-M01');
      setDatatype(attributeToEdit.datatype || 'string');
      setJsonPath(attributeToEdit.jsonPath || 'product_metadata.custom_field');
      setDescription(attributeToEdit.description || '');
      setFssaiRef(attributeToEdit.fssaiRef || 'FSS (Labelling & Display) Regulations 2020');
    }
  }, [attributeToEdit]);

  const categoryGroups = [
    'Product Metadata',
    'Packaging Geometry',
    'Symbols & Logos',
    'Recipe Formulation',
    'Ingredients Panel',
    'Allergens',
    'Nutritional Information',
    'Traceability & Legal',
    'Instructions & Usage',
    'Claims & Warnings',
    'Special Dietary Foods',
    'Fortification',
    'Organic & Special Categories',
    'QR & Digital Links',
    'Laboratory Testing',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!id.trim()) {
      setErrorMessage('Master Attribute ID is mandatory.');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Attribute Name is mandatory.');
      return;
    }
    if (!jsonPath.trim()) {
      setErrorMessage('Target JSON Schema Path is mandatory.');
      return;
    }

    const item: AttributeTaxonomyItem = {
      id: id.trim().toUpperCase(),
      name: name.trim(),
      categoryGroup,
      moduleCode,
      datatype,
      jsonPath: jsonPath.trim(),
      description: description.trim(),
      fssaiRef: fssaiRef.trim(),
    };

    addOrUpdateAttribute(item, attributeToEdit?.id);
    onSaved(item);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs animate-fade-in pb-16">
      {/* Header Banner */}
      <div
        className="relative overflow-hidden p-6 rounded-3xl border border-white/[0.08] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ background: 'linear-gradient(135deg, rgba(8,12,26,0.98) 0%, rgba(6,18,30,0.98) 100%)' }}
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
                {isEditing ? 'EDIT MASTER ATTRIBUTE' : 'CREATE MASTER ATTRIBUTE'}
              </span>
              <span className="text-slate-500 font-mono text-[11px]">Normalized JSON Schema Taxonomy</span>
            </div>
            <h1 className="text-xl font-black text-white mt-1 flex items-center gap-2">
              <LogoSymbol size="sm" pulse glow />
              {isEditing ? `Edit Attribute: ${id}` : 'New Master Attribute Schema Field'}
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
            type="button"
            onClick={handleSubmit}
            className="relative overflow-hidden flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all hover:-translate-y-0.5 shadow-glow-cyan cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #0891B2, #06B6D4)' }}
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save Changes' : 'Create Attribute'}</span>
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
        {/* Section 1 */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="border-b border-white/[0.06] pb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold text-xs">
              01
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Attribute Identification & Module Binding</h3>
              <p className="text-[11px] text-slate-400">Define unique schema ID, display label, category group, and bound compliance module.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Attribute ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g. ATTR-001 or ATTR-150"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Attribute Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Product Brand Name or Net Quantity"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white font-semibold focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Category Group
              </label>
              <select
                value={categoryGroup}
                onChange={(e) => setCategoryGroup(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                {categoryGroups.map((grp) => (
                  <option key={grp} value={grp} className="bg-slate-900">
                    {grp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Bound Compliance Module
              </label>
              <select
                value={moduleCode}
                onChange={(e) => setModuleCode(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-violet-300 font-bold focus:outline-none focus:border-violet-500 cursor-pointer"
              >
                {Object.values(modulesMap).map((m) => (
                  <option key={m.code} value={m.code} className="bg-slate-900">
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="border-b border-white/[0.06] pb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-bold text-xs">
              02
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">JSON Schema Mapping & Data Type</h3>
              <p className="text-[11px] text-slate-400">Map this attribute to the standardized LabelMate payload JSON path.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Data Type
              </label>
              <select
                value={datatype}
                onChange={(e) => setDatatype(e.target.value as any)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="string">string (Text / Code / License)</option>
                <option value="number">number (Quantity / Height / Weight / Percent)</option>
                <option value="boolean">boolean (True / False Presence)</option>
                <option value="array">array (List of Ingredients / Allergens / Additives)</option>
                <option value="object">object (Complex Nested Record)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                JSON Path (Payload Target) <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={jsonPath}
                onChange={(e) => setJsonPath(e.target.value)}
                placeholder="e.g. product_metadata.product_name"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Statutory Reference Citation
              </label>
              <input
                type="text"
                value={fssaiRef}
                onChange={(e) => setFssaiRef(e.target.value)}
                placeholder="e.g. FSS (Labelling and Display) Regulations 2020 – Reg. 5(1)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Field Description & Audit Purpose
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Explain what this attribute represents and why it is inspected during statutory compliance audits..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 resize-none focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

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
            <span>{isEditing ? 'Save Changes' : 'Create Attribute'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
