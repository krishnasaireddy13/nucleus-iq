import React, { useState, useEffect, useMemo } from 'react';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import {
  getStoredCategories,
  addOrUpdateCategory,
  deleteCategory,
  resetCategoriesToDefault,
  getStoredModules,
  addOrUpdateModule,
  deleteModule,
  resetModulesToDefault,
  getStoredAttributes,
  addOrUpdateAttribute,
  deleteAttribute
} from '../../lib/taxonomyStorage';
import { downloadJsonFile, downloadCsvFile, formatFCSCategoriesForExport, formatComplianceModulesForExport } from '../../lib/dataExporter';
import { EditCategoryModal } from './EditCategoryModal';
import { EditModuleModal } from './EditModuleModal';
import { EditAttributeModal } from './EditAttributeModal';
import { AssignAttributesModal } from './AssignAttributesModal';
import {
  Layers, Search, Download, BookOpen, ShieldCheck,
  CheckCircle2, AlertTriangle, ChevronRight, FolderTree,
  Plus, Edit3, Trash2, RotateCcw, XCircle, Tag, ChevronDown, ChevronUp, Copy, Check
} from 'lucide-react';

interface CategoriesRegistryViewProps {
  onCategoriesUpdated?: () => void;
  onOpenAddCategoryPage?: () => void;
  onOpenEditCategoryPage?: (cat: FCSCategoryItem) => void;
  onOpenAddModulePage?: () => void;
  onOpenEditModulePage?: (mod: { code: string; name: string; category: string }) => void;
}

export const CategoriesRegistryView: React.FC<CategoriesRegistryViewProps> = ({
  onCategoriesUpdated,
  onOpenAddCategoryPage,
  onOpenEditCategoryPage,
  onOpenAddModulePage,
  onOpenEditModulePage,
}) => {
  const [subView, setSubView] = useState<'fcs' | 'modules'>('fcs');
  const [categories, setCategories] = useState<FCSCategoryItem[]>([]);
  const [modules, setModules] = useState<Record<string, { code: string; name: string; category: string }>>({});
  const [attributes, setAttributes] = useState<AttributeTaxonomyItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [notice, setNotice] = useState<string | null>(null);

  // Accordion for expanded modules
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  // Modal states
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FCSCategoryItem | null>(null);
  const [isNewCategory, setIsNewCategory] = useState(false);

  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<{ code: string; name: string; category: string } | null>(null);
  const [isNewModule, setIsNewModule] = useState(false);

  // Attribute Assignment Modal state (for selecting existing attributes)
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetModuleForAssign, setTargetModuleForAssign] = useState<{ code: string; name?: string } | null>(null);

  // Attribute Modal state (for creating a brand new attribute)
  const [isAttributeModalOpen, setIsAttributeModalOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState<AttributeTaxonomyItem | null>(null);
  const [targetModuleCodeForAttr, setTargetModuleCodeForAttr] = useState<string | undefined>(undefined);

  useEffect(() => {
    setCategories(getStoredCategories());
    setModules(getStoredModules());
    setAttributes(getStoredAttributes());
  }, []);

  // Filtered FCS Categories
  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return categories.filter((c) => {
      const matchesSearch =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.statutoryReference.toLowerCase().includes(q);

      const matchesLevel = levelFilter === 'ALL' || String(c.level) === levelFilter;

      return matchesSearch && matchesLevel;
    });
  }, [categories, searchQuery, levelFilter]);

  // Filtered Modules
  const filteredModules = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return Object.values(modules).filter((m) => {
      return (
        !q ||
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [modules, searchQuery]);

  // Category Handlers
  const handleSaveCategory = (cat: FCSCategoryItem, previousCode?: string) => {
    const result = addOrUpdateCategory(cat, previousCode);
    setCategories(result.categories);
    if (result.affectedRulesCount > 0) {
      setNotice(`Saved FCS ${cat.code} and cascaded updates to ${result.affectedRulesCount} rules in the Rules Database!`);
    } else {
      setNotice(`FCS Category ${cat.code} (${cat.name}) successfully saved!`);
    }
    if (onCategoriesUpdated) onCategoriesUpdated();
  };

  const handleDeleteCategory = (cat: FCSCategoryItem) => {
    if (window.confirm(`Are you sure you want to delete FCS Category ${cat.code} (${cat.name})? It will be removed from all rule applicability lists.`)) {
      const result = deleteCategory(cat.code);
      setCategories(result.categories);
      setNotice(`Deleted FCS Category ${cat.code}. ${result.affectedRulesCount} referencing rules updated.`);
      if (onCategoriesUpdated) onCategoriesUpdated();
    }
  };

  const handleResetCategories = () => {
    if (window.confirm('Reset all FCS categories to official Gazette defaults?')) {
      const reset = resetCategoriesToDefault();
      setCategories(reset);
      setNotice('Reset all FCS categories to official Gazette defaults.');
      if (onCategoriesUpdated) onCategoriesUpdated();
    }
  };

  // Module Handlers
  const handleSaveModule = (mod: { code: string; name: string; category: string }, previousCode?: string) => {
    const result = addOrUpdateModule(mod, previousCode);
    setModules(result.modules);
    if (result.affectedRulesCount > 0) {
      setNotice(`Saved module ${mod.code} and cascaded code updates to ${result.affectedRulesCount} rules and linked attributes!`);
    } else {
      setNotice(`Compliance Module ${mod.code} (${mod.name}) successfully saved!`);
    }
    if (onCategoriesUpdated) onCategoriesUpdated();
  };

  const handleDeleteModule = (mod: { code: string; name: string; category: string }) => {
    if (window.confirm(`Are you sure you want to delete Module ${mod.code} (${mod.name})? All referencing rules will be unlinked.`)) {
      const result = deleteModule(mod.code);
      setModules(result.modules);
      setNotice(`Deleted Module ${mod.code}. ${result.affectedRulesCount} referencing rules unlinked in database.`);
      if (onCategoriesUpdated) onCategoriesUpdated();
    }
  };

  const handleResetModules = () => {
    if (window.confirm('Reset all 30 compliance modules to default?')) {
      const reset = resetModulesToDefault();
      setModules(reset);
      setNotice('Reset all 30 compliance modules to default.');
      if (onCategoriesUpdated) onCategoriesUpdated();
    }
  };

  // Attribute Handlers from within Module view
  const handleOpenAddAttributeForModule = (moduleCode: string) => {
    setTargetModuleCodeForAttr(moduleCode);
    setEditingAttribute(null);
    setIsAttributeModalOpen(true);
  };

  const handleSaveAttribute = (attr: AttributeTaxonomyItem, previousId?: string) => {
    const result = addOrUpdateAttribute(attr, previousId);
    setAttributes(result.attributes);
    setNotice(`Attribute ${attr.id} (${attr.name}) assigned to module ${attr.moduleCode}!`);
    if (onCategoriesUpdated) onCategoriesUpdated();
  };

  const handleDeleteAttribute = (attr: AttributeTaxonomyItem) => {
    if (window.confirm(`Delete attribute ${attr.id} (${attr.name})?`)) {
      const result = deleteAttribute(attr.id);
      setAttributes(result.attributes);
      setNotice(`Deleted ${attr.id}.`);
      if (onCategoriesUpdated) onCategoriesUpdated();
    }
  };

  const toggleModuleExpanded = (moduleCode: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleCode)) {
        next.delete(moduleCode);
      } else {
        next.add(moduleCode);
      }
      return next;
    });
  };

  const handleExportCategoriesJson = () => {
    downloadJsonFile(categories, 'nucleus_fcs_categories_taxonomy.json');
  };

  const handleExportCategoriesCsv = () => {
    const formatted = formatFCSCategoriesForExport(categories);
    downloadCsvFile(formatted as unknown as Record<string, unknown>[], 'nucleus_fcs_categories_taxonomy.csv');
  };

  const handleExportModulesJson = () => {
    downloadJsonFile(modules, 'nucleus_30_compliance_modules.json');
  };

  const handleExportModulesCsv = () => {
    const formatted = formatComplianceModulesForExport(modules);
    downloadCsvFile(formatted as unknown as Record<string, unknown>[], 'nucleus_30_compliance_modules.csv');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Category Modal */}
      <EditCategoryModal
        isOpen={isCategoryModalOpen}
        category={editingCategory}
        isNew={isNewCategory}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
      />

      {/* Module Modal */}
      <EditModuleModal
        isOpen={isModuleModalOpen}
        moduleItem={editingModule}
        isNew={isNewModule}
        onClose={() => setIsModuleModalOpen(false)}
        onSave={handleSaveModule}
        onOpenAssignAttributesForModule={(code, name) => {
          setTargetModuleForAssign({ code, name });
          setIsAssignModalOpen(true);
        }}
      />

      {/* Attribute Modal (when adding attribute to module) */}
      <EditAttributeModal
        isOpen={isAttributeModalOpen}
        attribute={editingAttribute}
        isNew={!editingAttribute}
        defaultModuleCode={targetModuleCodeForAttr}
        onClose={() => setIsAttributeModalOpen(false)}
        onSave={handleSaveAttribute}
      />

      {/* Assign Existing Attributes Modal */}
      {targetModuleForAssign && (
        <AssignAttributesModal
          isOpen={isAssignModalOpen}
          moduleCode={targetModuleForAssign.code}
          moduleName={targetModuleForAssign.name}
          onClose={() => {
            setIsAssignModalOpen(false);
            setTargetModuleForAssign(null);
          }}
          onAssigned={(count) => {
            setAttributes(getStoredAttributes());
            setNotice(`Assigned ${count} existing attributes to module ${targetModuleForAssign.code}!`);
            if (onCategoriesUpdated) onCategoriesUpdated();
          }}
          onCreateNew={(modCode) => {
            setIsAssignModalOpen(false);
            setTargetModuleCodeForAttr(modCode);
            setEditingAttribute(null);
            setIsAttributeModalOpen(true);
          }}
        />
      )}

      {/* Top Banner & Sub-View Switcher */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-950/40 via-slate-900/60 to-cyan-950/40 border border-violet-500/20 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg font-black text-white">Food Categorization System (IN-FCS) &amp; Compliance Modules</h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl">
            {categories.length} IN-FCS Category Classes &amp; {Object.keys(modules).length} Regulatory Compliance Modules. Pick from existing attributes or create new schema fields directly inside each module.
          </p>
        </div>

        {/* Sub-View Tabs & Exports */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Sub-view switcher */}
          <div className="p-1 rounded-xl bg-slate-950 border border-white/[0.08] flex items-center gap-1">
            <button
              onClick={() => setSubView('fcs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subView === 'fcs'
                  ? 'bg-violet-500/25 text-violet-300 border border-violet-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              FCS Categories ({categories.length})
            </button>
            <button
              onClick={() => setSubView('modules')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subView === 'modules'
                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Modules &amp; Attributes ({Object.keys(modules).length})
            </button>
          </div>

          {/* Add New Button */}
          <button
            onClick={() => {
              if (subView === 'fcs') {
                if (onOpenAddCategoryPage) {
                  onOpenAddCategoryPage();
                } else {
                  setIsNewCategory(true);
                  setEditingCategory(null);
                  setIsCategoryModalOpen(true);
                }
              } else {
                if (onOpenAddModulePage) {
                  onOpenAddModulePage();
                } else {
                  setIsNewModule(true);
                  setEditingModule(null);
                  setIsModuleModalOpen(true);
                }
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-glow-violet cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{subView === 'fcs' ? 'Add FCS Category' : 'Add Module'}</span>
          </button>

          {/* Export button */}
          <button
            onClick={subView === 'fcs' ? handleExportCategoriesJson : handleExportModulesJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/30 text-xs font-bold transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={subView === 'fcs' ? handleExportCategoriesCsv : handleExportModulesCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {/* Reset button */}
          <button
            onClick={subView === 'fcs' ? handleResetCategories : handleResetModules}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 text-slate-400 hover:text-rose-300 border border-white/[0.08] text-xs font-semibold transition-all cursor-pointer"
            title="Reset to statutory defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div className="p-3.5 rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs flex items-center justify-between animate-fade-in shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
            <span className="font-semibold">{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/[0.08] flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              subView === 'fcs'
                ? 'Search FCS categories by code (01.0, 01.1.2), name, or description...'
                : 'Search compliance modules (LM-M01, Product Identity, Nutritional)...'
            }
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500/50"
          />
        </div>

        {subView === 'fcs' && (
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-300 focus:outline-none focus:border-violet-500/50"
          >
            <option value="ALL">All Hierarchy Levels</option>
            <option value="1">Level 1 (Major Classes: 01.0 - 16.0)</option>
            <option value="2">Level 2 (Sub-categories: 01.1, 02.1...)</option>
            <option value="3">Level 3 (Specific Standard: 01.1.2...)</option>
          </select>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. FCS CATEGORIES VIEW                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {subView === 'fcs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Showing <strong className="text-violet-400">{filteredCategories.length}</strong> of {categories.length} IN-FCS Categories</span>
            <span className="font-mono text-[11px]">Live Database Sync Active &bull; FSSAI Standard</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((cat) => {
              const isLevel1 = cat.level === 1;
              return (
                <div
                  key={cat.code}
                  className={`p-5 rounded-2xl border transition-all duration-200 space-y-3 shadow-lg group ${
                    isLevel1
                      ? 'bg-slate-900/90 border-violet-500/30 hover:border-violet-500/50'
                      : 'bg-slate-900/60 border-white/[0.06] hover:border-white/[0.12] ml-0 md:ml-2'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-lg font-mono font-black text-xs ${
                        isLevel1
                          ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                          : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      }`}>
                        FCS {cat.code}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Level {cat.level}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {cat.isInfantExcluded && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Infant Excluded
                        </span>
                      )}
                      
                      <button
                        onClick={() => {
                          if (onOpenEditCategoryPage) {
                            onOpenEditCategoryPage(cat);
                          } else {
                            setIsNewCategory(false);
                            setEditingCategory(cat);
                            setIsCategoryModalOpen(true);
                          }
                        }}
                        className="p-1 rounded-lg bg-white/[0.05] hover:bg-violet-500/20 text-slate-300 hover:text-violet-300 transition-colors cursor-pointer"
                        title="Edit Category"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-sm leading-snug">{cat.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">{cat.description}</p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 font-mono">
                    <span className="truncate max-w-[200px]" title={cat.statutoryReference}>
                      {cat.statutoryReference}
                    </span>
                    {cat.parentCode && (
                      <span>Parent: {cat.parentCode}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. COMPLIANCE MODULES & DIRECT ATTRIBUTES VIEW (30+ MODULES)  */}
      {/* ───────────────────────────────────────────────────────────── */}
      {subView === 'modules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Showing <strong className="text-cyan-400">{filteredModules.length}</strong> Regulatory Compliance Modules</span>
            <span className="font-mono text-[11px]">Click a Module to View &amp; Add Attributes</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModules.map((m) => {
              const linkedAttributes = attributes.filter(a => a.moduleCode.trim().toUpperCase() === m.code.trim().toUpperCase());
              const isExpanded = expandedModules.has(m.code);

              return (
                <div
                  key={m.code}
                  className={`p-5 rounded-2xl bg-slate-900/80 border transition-all space-y-3 shadow-lg group ${
                    isExpanded ? 'border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)] md:col-span-2 lg:col-span-2' : 'border-white/[0.08] hover:border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg font-mono font-black text-xs bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {m.code}
                    </span>
                    
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.05] text-slate-300 border border-white/[0.08]">
                        {m.category}
                      </span>
                      <button
                        onClick={() => {
                          if (onOpenEditModulePage) {
                            onOpenEditModulePage(m);
                          } else {
                            setIsNewModule(false);
                            setEditingModule(m);
                            setIsModuleModalOpen(true);
                          }
                        }}
                        className="p-1 rounded-lg bg-white/[0.05] hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
                        title="Edit Module"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteModule(m)}
                        className="p-1 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete Module"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-sm">{m.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Enforces gazetted FSSAI rules governing {m.name.toLowerCase()}.
                    </p>
                  </div>

                  {/* Header summary & Expand/Collapse Attributes button */}
                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                    <button
                      onClick={() => toggleModuleExpanded(m.code)}
                      className="flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      <span>{linkedAttributes.length} Attributes</span>
                    </button>

                    <button
                      onClick={() => {
                        setTargetModuleForAssign({ code: m.code, name: m.name });
                        setIsAssignModalOpen(true);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-600/30 to-blue-600/30 hover:from-cyan-600/50 hover:to-blue-600/50 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold transition-all cursor-pointer"
                      title="Assign existing attributes or add new attributes to this module"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Assign Attributes</span>
                    </button>
                  </div>

                  {/* Expanded Attributes Tray */}
                  {isExpanded && (
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-white/[0.08] space-y-2 animate-fade-in text-xs">
                      <div className="flex items-center justify-between pb-1 border-b border-white/[0.06]">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                          <Tag className="w-3 h-3 text-cyan-400" /> Attributes Assigned to {m.code}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {linkedAttributes.length} schema fields
                        </span>
                      </div>

                      {linkedAttributes.length === 0 ? (
                        <div className="py-4 text-center text-slate-500 text-xs">
                          No attributes currently assigned. Click "+ Add Attribute" to create one.
                        </div>
                      ) : (
                        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                          {linkedAttributes.map((attr) => (
                            <div
                              key={attr.id}
                              className="p-2 rounded-lg bg-slate-900/90 border border-white/[0.05] hover:border-white/[0.12] flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span className="font-mono font-bold text-emerald-400 text-[11px] shrink-0">{attr.id}</span>
                                <span className="font-medium text-white truncate text-xs">{attr.name}</span>
                                <code className="text-[10px] text-amber-300/80 truncate font-mono hidden sm:inline">{attr.jsonPath}</code>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono bg-white/[0.05] text-slate-300 border border-white/[0.06]">
                                  {attr.datatype}
                                </span>
                                <button
                                  onClick={() => {
                                    setTargetModuleCodeForAttr(m.code);
                                    setEditingAttribute(attr);
                                    setIsAttributeModalOpen(true);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                                  title="Edit Attribute"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteAttribute(attr)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                  title="Delete Attribute"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
