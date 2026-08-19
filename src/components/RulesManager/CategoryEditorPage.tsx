import React, { useState, useEffect } from 'react';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import { addOrUpdateCategory, getStoredCategories } from '../../lib/taxonomyStorage';
import { LogoSymbol } from '../LogoSymbol';
import {
  Save,
  ArrowLeft,
  FolderTree,
  AlertTriangle,
  Layers,
  ShieldCheck,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react';

interface CategoryEditorPageProps {
  categoryToEdit?: FCSCategoryItem | null;
  onSaved: (savedCat: FCSCategoryItem) => void;
  onCancel: () => void;
}

export const CategoryEditorPage: React.FC<CategoryEditorPageProps> = ({
  categoryToEdit,
  onSaved,
  onCancel,
}) => {
  const isEditing = Boolean(categoryToEdit);

  const [code, setCode] = useState('17.0');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState<number>(1);
  const [parentCode, setParentCode] = useState('');
  const [statutoryReference, setStatutoryReference] = useState('FSS (Food Products Standards) 2011');
  const [isInfantExcluded, setIsInfantExcluded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [allCategories, setAllCategories] = useState<FCSCategoryItem[]>([]);

  useEffect(() => {
    setAllCategories(getStoredCategories());
    if (categoryToEdit) {
      setCode(categoryToEdit.code);
      setName(categoryToEdit.name);
      setDescription(categoryToEdit.description || '');
      setLevel(categoryToEdit.level || 1);
      setParentCode(categoryToEdit.parentCode || '');
      setStatutoryReference(categoryToEdit.statutoryReference || 'FSS (Food Products Standards) 2011');
      setIsInfantExcluded(Boolean(categoryToEdit.isInfantExcluded));
    }
  }, [categoryToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      setErrorMessage('FCS Category Code is mandatory.');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Category Name is mandatory.');
      return;
    }

    const item: FCSCategoryItem = {
      code: code.trim(),
      name: name.trim(),
      description: description.trim(),
      level: Number(level) || 1,
      parentCode: parentCode.trim() || undefined,
      statutoryReference: statutoryReference.trim() || 'FSS (Food Products Standards) 2011',
      isInfantExcluded,
    };

    addOrUpdateCategory(item, categoryToEdit?.code);
    onSaved(item);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs animate-fade-in pb-16">
      {/* Header Banner */}
      <div
        className="relative overflow-hidden p-6 rounded-3xl border border-white/[0.08] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ background: 'linear-gradient(135deg, rgba(8,12,26,0.98) 0%, rgba(18,8,30,0.98) 100%)' }}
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
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-violet-500/15 text-violet-300 border border-violet-500/30">
                {isEditing ? 'EDIT FCS CATEGORY' : 'CREATE FCS CATEGORY'}
              </span>
              <span className="text-slate-500 font-mono text-[11px]">Food Categorization System (IN-FCS)</span>
            </div>
            <h1 className="text-xl font-black text-white mt-1 flex items-center gap-2">
              <LogoSymbol size="sm" pulse glow />
              {isEditing ? `Edit Category: FCS ${code}` : 'New IN-FCS Food Category Class'}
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
            className="relative overflow-hidden flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all hover:-translate-y-0.5 shadow-glow-violet cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #8B5CF6)' }}
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save Changes' : 'Create Category'}</span>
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
            <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300 font-bold text-xs">
              01
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">IN-FCS Category Hierarchy & Classification</h3>
              <p className="text-[11px] text-slate-400">Specify statutory category code (e.g. 01.0, 01.1.2), hierarchy level, and parent code.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                FCS Category Code <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. 01.0 or 01.1.2"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono font-bold text-violet-300 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Hierarchy Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white font-bold focus:outline-none focus:border-violet-500 cursor-pointer"
              >
                <option value={1}>Level 1 (Major Food Class e.g. 01.0, 02.0)</option>
                <option value={2}>Level 2 (Sub-category e.g. 01.1, 01.2)</option>
                <option value={3}>Level 3 (Specific Standard e.g. 01.1.2)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Parent Category Code
              </label>
              <select
                value={parentCode}
                onChange={(e) => setParentCode(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 font-mono focus:outline-none focus:border-violet-500 cursor-pointer"
              >
                <option value="">None (Top-Level Category)</option>
                {allCategories
                  .filter((c) => c.code !== code)
                  .map((c) => (
                    <option key={c.code} value={c.code}>
                      FCS {c.code} — {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Category Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dairy products and analogues, excluding products of food category 2.0"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-white font-semibold focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Statutory Reference Citation
              </label>
              <input
                type="text"
                value={statutoryReference}
                onChange={(e) => setStatutoryReference(e.target.value)}
                placeholder="e.g. FSS (Food Products Standards and Food Additives) Regulations 2011"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Description & Scope
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe the foods covered under this category..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 resize-none focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="md:col-span-3 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isInfantExcluded}
                  onChange={(e) => setIsInfantExcluded(e.target.checked)}
                  className="rounded bg-slate-950 border-white/[0.2] text-amber-500 focus:ring-0 cursor-pointer"
                />
                <span className="text-slate-200 font-semibold text-xs">
                  Exclude from Infant & Young Children Foods (FCS 13.0 strict safety controls apply)
                </span>
              </label>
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
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl font-bold text-xs text-white transition-all shadow-glow-violet cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #8B5CF6)' }}
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save Changes' : 'Create Category'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
