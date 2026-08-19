import React, { useState, useEffect } from 'react';
import { FSSAIRuleRecord } from '../../types/fssaiRule';
import {
  getStoredAttributes,
  getStoredCategories,
  getStoredModules,
  getStoredCommodityStandards,
  getStoredAdditiveMPL,
  getStoredContaminantsMicro,
} from '../../lib/taxonomyStorage';
import { getStoredChangeLogs } from '../../lib/changeLogStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import {
  downloadJsonFile,
  downloadCsvFile,
  downloadExcelFile,
  formatRulesForExport,
  formatChangeLogsForExport,
  formatAttributesForExport,
  formatFCSCategoriesForExport,
  formatComplianceModulesForExport,
  formatCommodityStandardsForExport,
  formatAdditiveMPLForExport,
  formatContaminantsMicroForExport,
  generateUnifiedRuleBuildingPackage
} from '../../lib/dataExporter';
import {
  Download, FileSpreadsheet, FileText, Code2, Sparkles,
  Package, Check, Copy, Tag, FolderTree, BookOpen
} from 'lucide-react';

interface ExportStudioViewProps {
  rules: FSSAIRuleRecord[];
}

export const ExportStudioView: React.FC<ExportStudioViewProps> = ({ rules }) => {
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [attributes, setAttributes] = useState<AttributeTaxonomyItem[]>([]);
  const [categories, setCategories] = useState<FCSCategoryItem[]>([]);
  const [modules, setModules] = useState<Record<string, { code: string; name: string; category: string }>>({});

  useEffect(() => {
    setAttributes(getStoredAttributes());
    setCategories(getStoredCategories());
    setModules(getStoredModules());
  }, []);

  // Quick download handlers
  const handleExportRulesJson = () => {
    downloadJsonFile(rules, 'LabelMate_Master_Rules.json');
  };

  const handleExportRulesCsv = () => {
    const formatted = formatRulesForExport(rules);
    downloadCsvFile(formatted as unknown as Record<string, unknown>[], 'LabelMate_Master_Rules.csv');
  };

  const handleExportRulesExcel = () => {
    const formatted = formatRulesForExport(rules);
    downloadExcelFile([{ sheetName: 'Master_Rules', data: formatted as unknown as Record<string, unknown>[] }], 'LabelMate_Master_Rules.xlsx');
  };

  const handleExportAttributesJson = () => {
    downloadJsonFile(attributes, 'LabelMate_Master_Attributes.json');
  };

  const handleExportAttributesCsv = () => {
    const formatted = formatAttributesForExport(attributes);
    downloadCsvFile(formatted as unknown as Record<string, unknown>[], 'LabelMate_Master_Attributes.csv');
  };

  const handleExportAttributesExcel = () => {
    const formatted = formatAttributesForExport(attributes);
    downloadExcelFile([{ sheetName: 'Master_Attributes', data: formatted as unknown as Record<string, unknown>[] }], 'LabelMate_Master_Attributes.xlsx');
  };

  const handleExportCategoriesCsv = () => {
    const cats = formatFCSCategoriesForExport(categories);
    downloadCsvFile(cats as unknown as Record<string, unknown>[], 'LabelMate_FCS_Categories.csv');
  };

  const handleExportModulesCsv = () => {
    const mods = formatComplianceModulesForExport(modules);
    downloadCsvFile(mods as unknown as Record<string, unknown>[], 'LabelMate_Compliance_Modules.csv');
  };

  const handleExportCategoriesJson = () => {
    downloadJsonFile(categories, 'LabelMate_FCS_Categories.json');
  };

  const handleExportModulesJson = () => {
    downloadJsonFile(modules, 'LabelMate_Compliance_Modules.json');
  };

  const handleExportCategoriesAndModulesExcel = () => {
    const cats = formatFCSCategoriesForExport(categories);
    const mods = formatComplianceModulesForExport(modules);
    downloadExcelFile([
      { sheetName: 'FCS_Categories', data: cats as unknown as Record<string, unknown>[] },
      { sheetName: 'Compliance_Modules', data: mods as unknown as Record<string, unknown>[] }
    ], 'LabelMate_Taxonomy.xlsx');
  };

  const handleExportUnifiedMasterBundle = () => {
    const bundle = generateUnifiedRuleBuildingPackage(rules);
    downloadJsonFile(bundle, 'LabelMate_Unified_Master_Package.json');
  };

  const handleExportFullMasterWorkbook = () => {
    const changeLogs = formatChangeLogsForExport(getStoredChangeLogs());
    const formattedRules = formatRulesForExport(rules);
    const formattedAttrs = formatAttributesForExport(attributes);
    const formattedMods = formatComplianceModulesForExport(modules);
    const formattedCats = formatFCSCategoriesForExport(categories);
    const formattedComm = formatCommodityStandardsForExport(getStoredCommodityStandards());
    const formattedAdd = formatAdditiveMPLForExport(getStoredAdditiveMPL());
    const formattedCont = formatContaminantsMicroForExport(getStoredContaminantsMicro());

    downloadExcelFile([
      { sheetName: 'CHANGE_LOG', data: changeLogs as unknown as Record<string, unknown>[] },
      { sheetName: 'Master_Rules', data: formattedRules as unknown as Record<string, unknown>[] },
      { sheetName: 'Master_Attributes', data: formattedAttrs as unknown as Record<string, unknown>[] },
      { sheetName: 'Compliance_Modules', data: formattedMods as unknown as Record<string, unknown>[] },
      { sheetName: 'FCS_Categories', data: formattedCats as unknown as Record<string, unknown>[] },
      { sheetName: 'Commodity_Standards_Master', data: formattedComm as unknown as Record<string, unknown>[] },
      { sheetName: 'Additive_MPL_Master', data: formattedAdd as unknown as Record<string, unknown>[] },
      { sheetName: 'Contaminants_Residues_Micro', data: formattedCont as unknown as Record<string, unknown>[] },
    ], 'LabelMate_Database_v2_CORRECTED.xlsx');
  };

  const sampleRuleSnippet = JSON.stringify({
    provisional_rule_id: "RULE-CUSTOM-001",
    module_id: "LM-M06",
    attribute_id: "ATTR-009",
    target_field: "ingredients_panel.ingredient_list[].quid_declared_pct",
    regulation_reference: "FSS (Labelling & Display) Regs 2020 – Reg. 5(4)(c)",
    what_should_be_there: "Characterising ingredient percentage must be declared next to ingredient name or on front of pack.",
    validation_check: "Verify declared QUID percentage matches recipe incoming weight mass fraction within 0.5% tolerance.",
    severity: "CRITICAL",
    applicable_fcs_codes: ["ALL"],
    excluded_fcs_codes: [],
    is_active: true
  }, null, 2);

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(sampleRuleSnippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Master Bundle Card */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-emerald-950/60 via-slate-900/80 to-violet-950/60 border-2 border-emerald-500/30 shadow-2xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full Master Dataset &bull; Ready for Rule Authoring</span>
            </div>
            <h2 className="text-2xl font-black text-white">Unified Rule-Building Master Package</h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Export the entire multi-dimensional regulatory schema: all <strong className="text-emerald-400">{rules.length} active rules</strong>, the <strong className="text-cyan-400">{attributes.length} Master Attributes</strong> taxonomy, {categories.length} IN-FCS Food Categories, and {Object.keys(modules).length} Compliance Modules formatted for building custom rules, machine learning, or spreadsheet audit.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={handleExportUnifiedMasterBundle}
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 transition-all hover:scale-[1.02] shadow-glow-emerald cursor-pointer"
            >
              <Package className="w-5 h-5" />
              <span>Export Full JSON Master Package</span>
            </button>

            <button
              onClick={handleExportFullMasterWorkbook}
              className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm text-emerald-300 bg-white/[0.05] hover:bg-white/[0.1] border border-emerald-500/40 hover:border-emerald-400 transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              <span>Multi-Sheet Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Specialized Dataset Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Rules Database */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-white/[0.08] space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-white text-base">FSSAI Rules Database</h3>
            </div>
            <span className="font-mono font-bold text-xs text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              {rules.length} Rules
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Export all gazetted rule records including rule IDs, module mappings, regulation citations, checks, and severity ratings.
          </p>

          <div className="pt-2 flex items-center gap-2 flex-wrap">
            <button
              onClick={handleExportRulesJson}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-emerald-500/10 text-slate-200 hover:text-emerald-300 border border-white/[0.08] hover:border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>JSON</span>
            </button>

            <button
              onClick={handleExportRulesCsv}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-emerald-500/10 text-slate-200 hover:text-emerald-300 border border-white/[0.08] hover:border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV</span>
            </button>

            <button
              onClick={handleExportRulesExcel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-emerald-500/10 text-slate-200 hover:text-emerald-300 border border-white/[0.08] hover:border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Card 2: Master Attributes */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-white/[0.08] space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Tag className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-white text-base">Master Attributes Schema</h3>
            </div>
            <span className="font-mono font-bold text-xs text-cyan-400 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
              {attributes.length} Attributes
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Export the normalized attribute hierarchy: ID (ATTR-001..), JSON payload paths, datatypes, and statutory references.
          </p>

          <div className="pt-2 flex items-center gap-2 flex-wrap">
            <button
              onClick={handleExportAttributesJson}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-cyan-500/10 text-slate-200 hover:text-cyan-300 border border-white/[0.08] hover:border-cyan-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>JSON</span>
            </button>

            <button
              onClick={handleExportAttributesCsv}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-cyan-500/10 text-slate-200 hover:text-cyan-300 border border-white/[0.08] hover:border-cyan-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>CSV</span>
            </button>

            <button
              onClick={handleExportAttributesExcel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-cyan-500/10 text-slate-200 hover:text-cyan-300 border border-white/[0.08] hover:border-cyan-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
              <span>Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Card 3: FCS Categories & Compliance Modules */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-white/[0.08] space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FolderTree className="w-5 h-5 text-violet-400" />
              <h3 className="font-bold text-white text-base">FCS Categories &amp; Modules</h3>
            </div>
            <span className="font-mono font-bold text-xs text-violet-400 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
              {categories.length} FCS &bull; {Object.keys(modules).length} Modules
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Export the Indian Food Categorization System hierarchy and the 30 regulatory compliance modules with scope descriptors.
          </p>

          <div className="pt-2 flex items-center gap-2 flex-wrap">
            <button
              onClick={handleExportCategoriesJson}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-violet-500/10 text-slate-200 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-violet-400" />
              <span>FCS Categories (JSON)</span>
            </button>

            <button
              onClick={handleExportCategoriesCsv}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-violet-500/10 text-slate-200 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-violet-400" />
              <span>FCS Categories (CSV)</span>
            </button>

            <button
              onClick={handleExportModulesJson}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-violet-500/10 text-slate-200 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-violet-400" />
              <span>Modules (JSON)</span>
            </button>

            <button
              onClick={handleExportModulesCsv}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-violet-500/10 text-slate-200 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-violet-400" />
              <span>Modules (CSV)</span>
            </button>

            <button
              onClick={handleExportCategoriesAndModulesExcel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 hover:bg-violet-500/10 text-slate-200 hover:text-violet-300 border border-white/[0.08] hover:border-violet-500/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-violet-400" />
              <span>Multi-Sheet Excel</span>
            </button>
          </div>
        </div>

        {/* Card 4: Rule Authoring Schema Guide */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-white/[0.08] space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Code2 className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-white text-base">Rule Authoring Template</h3>
            </div>
            <button
              onClick={handleCopySnippet}
              className="flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200 cursor-pointer"
            >
              {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSnippet ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Use this JSON schema structure to author new rules for import or integration into custom auditing pipelines.
          </p>

          <div className="p-3 rounded-xl bg-slate-950 border border-white/[0.06] overflow-x-auto max-h-32">
            <pre className="text-[11px] font-mono text-slate-300 leading-tight">{sampleRuleSnippet}</pre>
          </div>
        </div>

      </div>
    </div>
  );
};
