import React, { useState, useEffect } from 'react';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import { getStoredCategories } from '../../lib/taxonomyStorage';
import { FolderTree, X, Save, AlertTriangle } from 'lucide-react';

interface EditCategoryModalProps {
  isOpen: boolean;
  category: FCSCategoryItem | null;
  isNew?: boolean;
  onClose: () => void;
  onSave: (cat: FCSCategoryItem, previousCode?: string) => void;
}

export const EditCategoryModal: React.FC<EditCategoryModalProps> = ({
  isOpen,
  category,
  isNew = false,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<FCSCategoryItem>({
    code: '99.0',
    name: '',
    description: '',
    level: 1,
    parentCode: '',
    statutoryReference: 'FSS (Food Products Standards) 2011',
    isInfantExcluded: false,
  });

  const [categoriesList, setCategoriesList] = useState<FCSCategoryItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      setCategoriesList(getStoredCategories());
      if (category) {
        setFormData({ ...category });
      } else {
        setFormData({
          code: '17.0',
          name: '',
          description: '',
          level: 1,
          parentCode: '',
          statutoryReference: 'FSS (Food Products Standards) 2011',
          isInfantExcluded: false,
        });
      }
    }
  }, [isOpen, category]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim()) {
      alert('Please fill out FCS Category Code and Name.');
      return;
    }
    onSave(formData, isNew ? undefined : category?.code);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-violet-500/30 shadow-2xl overflow-hidden">
        
        {/* Fixed Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <FolderTree className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {isNew ? 'Create New IN-FCS Category' : `Edit Category: FCS ${category?.code}`}
              </h3>
              <p className="text-xs text-slate-400">
                Changes cascade automatically to all rules referencing this category code.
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
        <form id="category-edit-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Category Code */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                FCS Category Code <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="e.g. 01.0 or 01.1.2"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white font-mono focus:border-violet-500 focus:outline-none"
                required
              />
            </div>

            {/* Hierarchy Level */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Hierarchy Level <span className="text-rose-400">*</span>
              </label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-violet-500 focus:outline-none cursor-pointer"
              >
                <option value={1}>Level 1 (Major Food Class: 01.0 - 16.0)</option>
                <option value={2}>Level 2 (Subcategory: 01.1, 02.1...)</option>
                <option value={3}>Level 3 (Specific Standard: 01.1.2...)</option>
              </select>
            </div>
          </div>

          {/* Category Name */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Category Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Dairy Products and Analogues"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-violet-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Parent Code */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Parent Category (Optional)
              </label>
              <select
                value={formData.parentCode || ''}
                onChange={(e) => setFormData({ ...formData, parentCode: e.target.value || undefined })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white font-mono focus:border-violet-500 focus:outline-none cursor-pointer"
              >
                <option value="">None (Root Level)</option>
                {categoriesList
                  .filter(c => c.code !== formData.code)
                  .map(c => (
                    <option key={c.code} value={c.code}>
                      FCS {c.code} — {c.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* Infant Exclusion Flag */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Infant Food Excluded Flag
              </label>
              <select
                value={formData.isInfantExcluded ? 'YES' : 'NO'}
                onChange={(e) => setFormData({ ...formData, isInfantExcluded: e.target.value === 'YES' })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-violet-500 focus:outline-none cursor-pointer"
              >
                <option value="NO">No (Standard Foods)</option>
                <option value="YES">Yes (Infant Formula / IMS Act Restrictions)</option>
              </select>
            </div>
          </div>

          {/* Statutory Reference */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              FSSAI Statutory Reference / Section
            </label>
            <input
              type="text"
              value={formData.statutoryReference}
              onChange={(e) => setFormData({ ...formData, statutoryReference: e.target.value })}
              placeholder="e.g. FSS (Food Products Standards) 2011 - Section 2.1"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.1] text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              Description &amp; Product Scope
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Foods, ingredients and products encompassed by this category..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.1] text-white leading-relaxed focus:border-violet-500 focus:outline-none"
            />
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
            form="category-edit-form"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold transition-all shadow-glow-violet cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isNew ? 'Create Category' : 'Save & Cascade Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
