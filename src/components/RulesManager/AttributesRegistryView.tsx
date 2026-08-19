import React, { useState, useEffect, useMemo } from 'react';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import {
  getStoredAttributes,
  addOrUpdateAttribute,
  deleteAttribute,
  resetAttributesToDefault,
  getStoredModules
} from '../../lib/taxonomyStorage';
import { downloadJsonFile, downloadCsvFile, formatAttributesForExport } from '../../lib/dataExporter';
import { EditAttributeModal } from './EditAttributeModal';
import {
  Search, Tag, Download, Copy, Check, Filter,
  Layers, Code2, Plus, Edit3, Trash2, RotateCcw,
  CheckCircle2, XCircle, AlertTriangle
} from 'lucide-react';

interface AttributesRegistryViewProps {
  onAttributesUpdated?: () => void;
  onOpenAddPage?: () => void;
  onOpenEditPage?: (attr: AttributeTaxonomyItem) => void;
}

export const AttributesRegistryView: React.FC<AttributesRegistryViewProps> = ({
  onAttributesUpdated,
  onOpenAddPage,
  onOpenEditPage,
}) => {
  const [attributes, setAttributes] = useState<AttributeTaxonomyItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedDatatype, setSelectedDatatype] = useState<string>('ALL');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Edit / Add Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState<AttributeTaxonomyItem | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  useEffect(() => {
    setAttributes(getStoredAttributes());
  }, []);

  // Distinct groups
  const groups = useMemo(() => {
    const set = new Set<string>();
    attributes.forEach(a => set.add(a.categoryGroup));
    return Array.from(set).sort();
  }, [attributes]);

  // Filtered attributes
  const filteredAttributes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return attributes.filter(a => {
      const matchesSearch =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.jsonPath.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.moduleCode.toLowerCase().includes(q) ||
        a.fssaiRef.toLowerCase().includes(q);

      const matchesGroup = selectedGroup === 'ALL' || a.categoryGroup === selectedGroup;
      const matchesType = selectedDatatype === 'ALL' || a.datatype === selectedDatatype;

      return matchesSearch && matchesGroup && matchesType;
    });
  }, [attributes, searchQuery, selectedGroup, selectedDatatype]);

  const handleCopyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const handleOpenAddModal = () => {
    if (onOpenAddPage) {
      onOpenAddPage();
    } else {
      setIsCreatingNew(true);
      setEditingAttribute(null);
      setIsModalOpen(true);
    }
  };

  const handleOpenEditModal = (attr: AttributeTaxonomyItem) => {
    if (onOpenEditPage) {
      onOpenEditPage(attr);
    } else {
      setIsCreatingNew(false);
      setEditingAttribute(attr);
      setIsModalOpen(true);
    }
  };

  const handleSaveAttribute = (attr: AttributeTaxonomyItem, previousId?: string) => {
    const result = addOrUpdateAttribute(attr, previousId);
    setAttributes(result.attributes);
    if (result.affectedRulesCount > 0) {
      setNotice(`Saved ${attr.id} and cascaded changes to ${result.affectedRulesCount} rules in the Rules Database!`);
    } else {
      setNotice(`Attribute ${attr.id} (${attr.name}) successfully saved!`);
    }
    if (onAttributesUpdated) onAttributesUpdated();
  };

  const handleDeleteAttribute = (attr: AttributeTaxonomyItem) => {
    if (window.confirm(`Are you sure you want to delete attribute ${attr.id} (${attr.name})? All referencing rules will be unlinked.`)) {
      const result = deleteAttribute(attr.id);
      setAttributes(result.attributes);
      setNotice(`Deleted ${attr.id}. ${result.affectedRulesCount} referencing rules unlinked in database.`);
      if (onAttributesUpdated) onAttributesUpdated();
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all 114 attributes back to original statutory gazette defaults?')) {
      const reset = resetAttributesToDefault();
      setAttributes(reset);
      setNotice('Reset all attributes to official FSSAI Gazette defaults.');
      if (onAttributesUpdated) onAttributesUpdated();
    }
  };

  const handleExportJson = () => {
    downloadJsonFile(attributes, 'nucleus_master_114_attributes.json');
  };

  const handleExportCsv = () => {
    const formatted = formatAttributesForExport(attributes);
    downloadCsvFile(formatted as unknown as Record<string, unknown>[], 'nucleus_master_114_attributes.csv');
  };

  const modules = getStoredModules();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Edit / Add Attribute Modal */}
      <EditAttributeModal
        isOpen={isModalOpen}
        attribute={editingAttribute}
        isNew={isCreatingNew}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAttribute}
      />

      {/* Top Banner & Quick Actions */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900/60 to-cyan-950/40 border border-emerald-500/20 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-black text-white">
              Master Attributes Taxonomy ({attributes.length} Active Schema)
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl">
            Normalized JSON Schema attribute mapping for formulation recipes, packaging artwork geometry, nutritional tables, and statutory declarations.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-xs font-bold transition-all shadow-glow-emerald cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Attribute</span>
          </button>

          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer"
            title="Download Master Attributes JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all cursor-pointer"
            title="Download Master Attributes CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 text-slate-400 hover:text-rose-300 border border-white/[0.08] text-xs font-semibold transition-all cursor-pointer"
            title="Reset to official 114 Gazette attributes"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs flex items-center justify-between animate-fade-in shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold">{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/[0.08] flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search attributes by ID (ATTR-001), name, JSON path, or FSSAI clause..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        {/* Group Filter */}
        <div className="flex items-center gap-2">
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50"
          >
            <option value="ALL">All Groups ({groups.length})</option>
            {groups.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          {/* Datatype Filter */}
          <select
            value={selectedDatatype}
            onChange={(e) => setSelectedDatatype(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/[0.08] text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50"
          >
            <option value="ALL">All Types</option>
            <option value="string">String</option>
            <option value="number">Number</option>
            <option value="boolean">Boolean</option>
            <option value="array">Array</option>
            <option value="object">Object</option>
          </select>
        </div>
      </div>

      {/* Result Count Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>Showing <strong className="text-emerald-400">{filteredAttributes.length}</strong> of {attributes.length} Dynamic Attributes</span>
        <span className="font-mono text-[11px]">Normalized JSON Schema &bull; Live Database Sync Active</span>
      </div>

      {/* Attributes Table (Desktop) */}
      <div className="hidden lg:block overflow-x-auto rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-xl shadow-xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] bg-slate-950/80 text-slate-300 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Attribute Name</th>
              <th className="py-3 px-4">Category Group</th>
              <th className="py-3 px-4">Module</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">JSON Path (Payload Target)</th>
              <th className="py-3 px-4">FSSAI Reference</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] text-slate-300">
            {filteredAttributes.map((attr) => {
              const moduleInfo = modules[attr.moduleCode];
              const isCopied = copiedPath === attr.jsonPath;
              const typeColor: Record<string, string> = {
                string: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
                number: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                boolean: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                array: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
                object: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
              };

              return (
                <tr key={attr.id} className="hover:bg-white/[0.03] transition-colors group">
                  <td className="py-3 px-4 font-mono font-bold text-emerald-400 whitespace-nowrap">
                    {attr.id}
                  </td>
                  <td className="py-3 px-4 font-semibold text-white max-w-[200px]">
                    <div>{attr.name}</div>
                    <div className="text-[11px] text-slate-400 font-normal truncate" title={attr.description}>
                      {attr.description}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-300">
                    <span className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.06] text-[10px]">
                      {attr.categoryGroup}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-mono text-[11px] text-violet-300 font-semibold" title={moduleInfo?.name || attr.moduleCode}>
                      {attr.moduleCode}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border font-semibold ${typeColor[attr.datatype] || 'bg-slate-800 text-slate-300'}`}>
                      {attr.datatype}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-300 max-w-[240px] truncate" title={attr.jsonPath}>
                    <code className="px-1.5 py-0.5 rounded bg-slate-950 border border-white/[0.06] text-amber-300/90">
                      {attr.jsonPath}
                    </code>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-[11px] text-slate-400 font-mono">
                    {attr.fssaiRef}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleCopyPath(attr.jsonPath)}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 border-white/[0.08]'
                        }`}
                        title="Copy JSON Path"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => handleOpenEditModal(attr)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-violet-500/20 text-slate-300 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 transition-all cursor-pointer"
                        title="Edit Attribute"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteAttribute(attr)}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-white/[0.08] hover:border-rose-500/30 transition-all cursor-pointer"
                        title="Delete Attribute"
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

      {/* Mobile Card List View (< 1024px) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
        {filteredAttributes.map((attr) => {
          const isCopied = copiedPath === attr.jsonPath;
          return (
            <div key={attr.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/[0.08] space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-400 text-xs">{attr.id}</span>
                
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/[0.05] text-slate-300 border border-white/[0.08]">
                    {attr.datatype}
                  </span>
                  <button
                    onClick={() => handleOpenEditModal(attr)}
                    className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-violet-500/20 text-slate-300 hover:text-violet-300 cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteAttribute(attr)}
                    className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-white text-sm">{attr.name}</h4>
                <p className="text-xs text-slate-400 leading-relaxed mt-0.5">{attr.description}</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-950 border border-white/[0.06] flex items-center justify-between gap-2">
                <code className="text-[11px] font-mono text-amber-300/90 truncate">{attr.jsonPath}</code>
                <button
                  onClick={() => handleCopyPath(attr.jsonPath)}
                  className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-slate-300 cursor-pointer flex-shrink-0"
                  title="Copy Path"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                <span>{attr.moduleCode} &bull; {attr.categoryGroup}</span>
                <span>{attr.fssaiRef}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
