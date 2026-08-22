import React, { useState, useEffect, useMemo } from 'react';
import { FSSAIRuleRecord, RuleSeverity, EvaluationType } from '../../types/fssaiRule';
import {
  getStoredDynamicRules,
  deriveRegulatoryBody,
} from '../../lib/ruleStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import {
  downloadJsonFile,
  downloadCsvFile,
  downloadExcelFile,
  formatRulesForExport,
  formatAttributesForExport,
  formatFCSCategoriesForExport,
  formatComplianceModulesForExport,
} from '../../lib/dataExporter';
import {
  getStoredAttributes,
  getStoredCategories,
  getStoredModules,
  getStoredCommodityStandards,
  getStoredAdditiveMPL,
  getStoredContaminantsMicro,
} from '../../lib/taxonomyStorage';
import { AttributesRegistryView } from './AttributesRegistryView';
import { CategoriesRegistryView } from './CategoriesRegistryView';
import { ExportStudioView } from './ExportStudioView';
import { CommodityStandardsView, CommodityStandardItem } from './CommodityStandardsView';
import { AdditivesMPLView, AdditiveMPLItem } from './AdditivesMPLView';
import { ContaminantsMicroView, ContaminantMicroItem } from './ContaminantsMicroView';
import {
  BookOpen,
  Search,
  RefreshCw,
  Tag,
  FolderTree,
  Package,
  Download,
  FlaskConical,
  ShieldAlert,
  Database,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface RulesManagerProps {
  onRulesUpdated?: () => void;
  onOpenAddRulePage?: () => void;
  onOpenEditRulePage?: (ruleToEdit: FSSAIRuleRecord) => void;
  onOpenAddAttributePage?: () => void;
  onOpenEditAttributePage?: (attr: AttributeTaxonomyItem) => void;
  onOpenAddCategoryPage?: () => void;
  onOpenEditCategoryPage?: (cat: FCSCategoryItem) => void;
  onOpenAddModulePage?: () => void;
  onOpenEditModulePage?: (mod: { code: string; name: string; category: string }) => void;
}

import { BACKEND_URL } from '../../lib/auditApi';

export const RulesManager: React.FC<RulesManagerProps> = ({

  onOpenAddAttributePage,
  onOpenEditAttributePage,
  onOpenAddCategoryPage,
  onOpenEditCategoryPage,
  onOpenAddModulePage,
  onOpenEditModulePage,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'rules' | 'attributes' | 'categories' | 'commodity' | 'additives' | 'contaminants' | 'exporter'
  >('rules');

  const [rules, setRules] = useState<FSSAIRuleRecord[]>(() => getStoredDynamicRules());
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [authorityFilter, setAuthorityFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Active SQL Taxonomy state
  const [storedModules, setStoredModules] = useState<Record<string, { code: string; name: string; category: string }>>(() => getStoredModules());
  const [storedAttributes, setStoredAttributes] = useState<AttributeTaxonomyItem[]>(() => getStoredAttributes());
  const [storedCategories, setStoredCategories] = useState<FCSCategoryItem[]>(() => getStoredCategories());
  const [storedCommodityStandards, setStoredCommodityStandardsState] = useState<CommodityStandardItem[]>(() => getStoredCommodityStandards());
  const [storedAdditiveMPL, setStoredAdditiveMPLState] = useState<AdditiveMPLItem[]>(() => getStoredAdditiveMPL());
  const [storedContaminantsMicro, setStoredContaminantsMicroState] = useState<ContaminantMicroItem[]>(() => getStoredContaminantsMicro());

  const fetchSqlRules = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/rules?fcs_code=ALL`);
      if (response.ok) {

        const data = await response.json();
        if (data.rules && Array.isArray(data.rules) && data.rules.length > 0) {
          const formatted: FSSAIRuleRecord[] = data.rules.map((r: any, idx: number) => ({
            provisional_rule_id: r.Rule_ID || `LM-${idx + 1}`,
            original_rule_id: r.Rule_ID || `RULE-${idx + 1}`,
            regulatory_body: r.Regulatory_Body || 'FSSAI',
            module_id: r.Module_ID || 'LM-M01',
            checklist: r.Checklist_Category || 'General Requirements',
            attribute_id: r.Attribute_ID || 'ATTR-001',
            target_field: r.Target_Field || 'product_metadata.product_name',
            regulation_reference: r.Regulation_Reference || 'FSS Act 2006',
            what_should_be_there: r.Statutory_Requirement || '',
            validation_check: r.Validation_Check || '',
            severity: (r.Severity || 'MAJOR') as RuleSeverity,
            evaluation_type: (r.Evaluation_Type || 'PRESENCE') as EvaluationType,
            applicable_fcs_codes: r.Applicable_FCS_Codes ? r.Applicable_FCS_Codes.split(',').map((c: string) => c.trim()) : ['ALL'],
            corrective_action: r.Corrective_Action || 'Rectify packaging declaration.',
            is_active: true,
            content_status: 'VERIFIED',
          }));
          setRules(formatted);
        }
      }
    } catch (err) {
      console.warn('SQL fetch notice, using cached rules:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSqlRules();
  }, []);

  const totalRules = rules.length;

  // Filtered Rules
  const filteredRules = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return rules.filter((r) => {
      const matchesSearch =
        !q ||
        (r.provisional_rule_id || '').toLowerCase().includes(q) ||
        (r.original_rule_id || r.rule_id || '').toLowerCase().includes(q) ||
        (r.regulatory_body || '').toLowerCase().includes(q) ||
        (r.regulation_reference || '').toLowerCase().includes(q) ||
        (r.what_should_be_there || '').toLowerCase().includes(q) ||
        (r.target_field || '').toLowerCase().includes(q);

      const ruleAuth = deriveRegulatoryBody(r);
      const matchesAuthority = authorityFilter === 'ALL' || ruleAuth.toLowerCase() === authorityFilter.toLowerCase();
      const matchesSev = severityFilter === 'ALL' || r.severity === severityFilter;

      return matchesSearch && matchesAuthority && matchesSev;
    });
  }, [rules, searchQuery, authorityFilter, severityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRules.length / pageSize));
  const paginatedRules = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRules.slice(start, start + pageSize);
  }, [filteredRules, currentPage, pageSize]);

  // Exports
  const handleExportJson = () => {
    downloadJsonFile(rules, 'nucleus_sql_statutory_rules.json');
  };

  const handleExportCsv = () => {
    const exportRows = formatRulesForExport(rules);
    downloadCsvFile(exportRows as unknown as Record<string, unknown>[], 'nucleus_sql_statutory_rules.csv');
  };

  const handleExportExcel = () => {
    downloadExcelFile(
      [
        { sheetName: 'Rules', data: formatRulesForExport(rules) as unknown as Record<string, unknown>[] },
        { sheetName: 'Attributes', data: formatAttributesForExport(storedAttributes) as unknown as Record<string, unknown>[] },
        { sheetName: 'Categories', data: formatFCSCategoriesForExport(storedCategories) as unknown as Record<string, unknown>[] },
        { sheetName: 'Modules', data: formatComplianceModulesForExport(storedModules) as unknown as Record<string, unknown>[] },
      ],
      'nucleus_sql_statutory_database.xlsx'
    );
  };

  return (
    <div className="space-y-6 text-[#0F172A] animate-fade-in pb-12">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. CLEAN MODERN HEADER & DATABASE TELEMETRY                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="pill-badge pill-brand font-mono text-[10px]">
                SQL DATABASE (rules.db)
              </span>
              <span className="pill-badge pill-success font-mono text-[10px]">
                {totalRules.toLocaleString()} ACTIVE RECORDS
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2 font-outfit">
              <Database className="w-6 h-6 text-blue-600" />
              Statutory Law Matrix &amp; Schema Registry
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Querying native SQLite database table <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-blue-700 font-bold">rules</code> across official statutory standards.
            </p>
          </div>

          {/* Direct Export CTAs */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleExportCsv}
              className="btn-modern-secondary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleExportJson}
              className="btn-modern-secondary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>Export JSON</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="btn-modern-primary text-xs py-2 px-3.5 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export SQL Master (XLSX)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. SQL DATA MODEL NAVIGATION TABS (Mobile Touch Carousel)     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('rules')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'rules'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4 text-blue-600" />
          <span>SQL Rules Catalog</span>
          <span className="pill-badge pill-neutral text-[10px]">{totalRules}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('attributes')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'attributes'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Tag className="w-4 h-4 text-blue-600" />
          <span>159 Master Attributes</span>
          <span className="pill-badge pill-neutral text-[10px]">{storedAttributes.length}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('categories')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'categories'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FolderTree className="w-4 h-4 text-blue-600" />
          <span>IN-FCS Categories</span>
          <span className="pill-badge pill-neutral text-[10px]">{storedCategories.length}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('commodity')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'commodity'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Commodity Standards</span>
          <span className="pill-badge pill-neutral text-[10px]">{storedCommodityStandards.length}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('additives')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'additives'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FlaskConical className="w-4 h-4 text-blue-600" />
          <span>Additive MPL (Appx A)</span>
          <span className="pill-badge pill-neutral text-[10px]">{storedAdditiveMPL.length}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('contaminants')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'contaminants'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-blue-600" />
          <span>Contaminants &amp; Limits</span>
          <span className="pill-badge pill-neutral text-[10px]">{storedContaminantsMicro.length}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('exporter')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'exporter'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Package className="w-4 h-4 text-blue-600" />
          <span>Export Studio</span>
        </button>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. SQL RULES CATALOG TABLE VIEW                               */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'rules' && (
        <div className="space-y-4">
          {/* Search & Query Filters */}
          <div className="modern-card p-4 bg-white grid grid-cols-1 sm:grid-cols-12 gap-3 shadow-xs">
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search SQL rules by ID, field, or requirement text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={authorityFilter}
                onChange={(e) => setAuthorityFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="ALL">All Authorities</option>
                <option value="FSSAI">FSSAI</option>
                <option value="Legal Metrology">Legal Metrology (LMPC)</option>
                <option value="BIS">BIS Standards</option>
                <option value="AGMARK">AGMARK</option>
                <option value="AYUSH">AYUSH Ministry</option>
                <option value="EIA">Export Inspection Council (EIC)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="ALL">All Severities</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="MAJOR">MAJOR</option>
                <option value="MINOR">MINOR</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                onClick={fetchSqlRules}
                className="btn-modern-secondary w-full text-xs py-2 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Sync SQL</span>
              </button>
            </div>
          </div>

          {/* SQL Records Data Table */}
          <div className="modern-card overflow-x-auto bg-white border border-slate-200 shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                  <th className="py-3 px-3">Rule ID</th>
                  <th className="py-3 px-3">Authority</th>
                  <th className="py-3 px-3">Module &amp; Target Field</th>
                  <th className="py-3 px-3">Statutory Requirement</th>
                  <th className="py-3 px-3">Severity</th>
                  <th className="py-3 px-3">Applicable FCS</th>
                  <th className="py-3 px-3">Regulation Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {paginatedRules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 italic">
                      No SQL statutory records matching current search parameters.
                    </td>
                  </tr>
                ) : (
                  paginatedRules.map((rule) => {
                    const ruleKey = rule.provisional_rule_id || rule.original_rule_id || 'RULE';
                    const isCrit = rule.severity === 'CRITICAL';
                    const isMaj = rule.severity === 'MAJOR';

                    return (
                      <tr key={ruleKey} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                          {ruleKey}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          {rule.regulatory_body || 'FSSAI'}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-semibold text-[#0F172A]">{rule.module_id}</div>
                          <div className="text-[10.5px] font-mono text-slate-500">{rule.target_field}</div>
                        </td>
                        <td className="py-2.5 px-3 max-w-xs">
                          <div className="line-clamp-2 text-slate-800 font-medium">{rule.what_should_be_there}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 italic">{rule.validation_check}</div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`pill-badge ${
                              isCrit ? 'pill-danger' : isMaj ? 'pill-warning' : 'pill-neutral'
                            }`}
                          >
                            {rule.severity}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                          {rule.applicable_fcs_codes ? rule.applicable_fcs_codes.join(', ') : 'ALL'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px] max-w-xs line-clamp-1">
                          {rule.regulation_reference}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <div>
                  Showing page <strong className="text-slate-900">{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredRules.length} records)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="btn-modern-secondary py-1 px-3 text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="btn-modern-secondary py-1 px-3 text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. ATTRIBUTES REGISTRY VIEW                                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'attributes' && (
        <AttributesRegistryView
          onOpenAddPage={onOpenAddAttributePage}
          onOpenEditPage={onOpenEditAttributePage}
        />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 5. FCS CATEGORIES VIEW                                        */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'categories' && (
        <CategoriesRegistryView
          onOpenAddCategoryPage={onOpenAddCategoryPage}
          onOpenEditCategoryPage={onOpenEditCategoryPage}
          onOpenAddModulePage={onOpenAddModulePage}
          onOpenEditModulePage={onOpenEditModulePage}
        />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 6. COMMODITY STANDARDS VIEW                                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'commodity' && (
        <CommodityStandardsView standards={storedCommodityStandards} />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 7. ADDITIVES MPL VIEW                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'additives' && (
        <AdditivesMPLView additives={storedAdditiveMPL} />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 8. CONTAMINANTS & MICROBIOLOGICAL LIMITS VIEW                 */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'contaminants' && (
        <ContaminantsMicroView contaminants={storedContaminantsMicro} />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 9. EXPORT STUDIO VIEW                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'exporter' && (
        <ExportStudioView rules={rules} />
      )}
    </div>
  );
};
