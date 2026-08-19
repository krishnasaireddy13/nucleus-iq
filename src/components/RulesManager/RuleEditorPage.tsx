import React, { useState, useEffect } from 'react';
import { FSSAIRuleRecord, RuleSeverity, EvaluationType } from '../../types/fssaiRule';
import { addOrUpdateDynamicRule } from '../../lib/ruleStorage';
import { getStoredModules, getStoredAttributes, getStoredCategories } from '../../lib/taxonomyStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import { LogoSymbol } from '../LogoSymbol';
import {
  Save,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Sparkles,
  Layers,
  Code2,
  Tag,
  ShieldCheck,
  Edit3,
  ListFilter,
  Check,
  Plus,
  X,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Info,
  Sliders,
  FileText,
  Workflow,
  CheckCircle,
} from 'lucide-react';

export const FSSAI_FCS_CATEGORIES = [
  { code: 'ALL', name: 'ALL — Universal / All Food Categories' },
  { code: '01.0', name: '01.0 — Dairy Products & Analogues' },
  { code: '01.1.2', name: '01.1.2 — Fluid Milk & Liquid Milk Products' },
  { code: '01.2', name: '01.2 — Fermented & Renneted Milk Products' },
  { code: '01.3', name: '01.3 — Condensed Milk & Evaporated Milk' },
  { code: '01.5', name: '01.5 — Milk Powder & Cream Powder' },
  { code: '01.6', name: '01.6 — Cheese & Processed Cheese' },
  { code: '02.0', name: '02.0 — Fats & Oils, Fat Emulsions' },
  { code: '02.1', name: '02.1 — Vegetable Oils & Animal Fats' },
  { code: '02.2', name: '02.2 — Butter, Ghee & Margarine' },
  { code: '03.0', name: '03.0 — Edible Ices & Ice Cream' },
  { code: '04.0', name: '04.0 — Fruits & Vegetables, Nuts & Seeds' },
  { code: '05.0', name: '05.0 — Confectionery, Chocolates & Cocoa' },
  { code: '06.0', name: '06.0 — Cereals, Flours, Bakery & Starches' },
  { code: '07.0', name: '07.0 — Bakery Products (Bread, Biscuits, Cakes)' },
  { code: '08.0', name: '08.0 — Meat & Meat Products' },
  { code: '09.0', name: '09.0 — Fish & Fish Products' },
  { code: '10.0', name: '10.0 — Eggs & Egg Products' },
  { code: '11.0', name: '11.0 — Sweeteners, Honey & Sugar' },
  { code: '12.0', name: '12.0 — Salts, Spices, Soups, Sauces & Salads' },
  { code: '13.0', name: '13.0 — Foods Intended for Particular Nutritional Uses' },
  { code: '13.1', name: '13.1 — Infant Formulae & Follow-up Foods' },
  { code: '13.2', name: '13.2 — Complementary Foods for Infants & Young Children' },
  { code: '14.0', name: '14.0 — Beverages (Non-Alcoholic & Alcoholic)' },
  { code: '14.1', name: '14.1 — Non-Alcoholic Beverages (Juices, Soft Drinks)' },
  { code: '14.2', name: '14.2 — Alcoholic Beverages (Beer, Wine, Spirits)' },
  { code: '15.0', name: '15.0 — Ready-to-Eat Savoury Snacks' },
  { code: '16.0', name: '16.0 — Prepared Foods & Composite Dishes' },
];

interface RuleEditorPageProps {
  ruleToEdit?: FSSAIRuleRecord | null;
  onRuleSaved: (savedRule: FSSAIRuleRecord) => void;
  onCancel: () => void;
}

export const RuleEditorPage: React.FC<RuleEditorPageProps> = ({
  ruleToEdit,
  onRuleSaved,
  onCancel,
}) => {
  const isEditing = Boolean(ruleToEdit);
  const defaultSuffix = Date.now().toString().slice(-6);

  // Group 1: Identifiers & Taxonomy
  const [provisionalId, setProvisionalId] = useState('');
  const [originalId, setOriginalId] = useState('');
  const [regulatoryBody, setRegulatoryBody] = useState('FSSAI');
  const [moduleId, setModuleId] = useState('LM-M01');
  const [checklist, setChecklist] = useState('Product Identity Checklist');
  const [attributeId, setAttributeId] = useState('ATTR-001');

  // Group 2: Statutory Legal Foundation
  const [regulationRef, setRegulationRef] = useState('FSS (Labelling & Display) Regulations 2020 – Reg. 5(1)');
  const [whatShouldBeThere, setWhatShouldBeThere] = useState('');
  const [why, setWhy] = useState('Ensures statutory consumer transparency and food safety.');

  // Group 3: Inspection & Remediation
  const [validationCheck, setValidationCheck] = useState('Inspect target field in label payload.');
  const [nonComplianceConsequence, setNonComplianceConsequence] = useState('Statutory non-compliance penalty under FSS Act 2006.');
  const [correctiveAction, setCorrectiveAction] = useState('Update product label artwork to comply with statutory FSSAI standard.');

  // Group 4: Risk Severity & FCS Scope
  const [severity, setSeverity] = useState<RuleSeverity>('CRITICAL');
  const [applicableFcsText, setApplicableFcsText] = useState('ALL');
  const [selectedApplicableFcs, setSelectedApplicableFcs] = useState('ALL');
  const [excludedFcsText, setExcludedFcsText] = useState('');
  const [selectedExcludedFcs, setSelectedExcludedFcs] = useState('NONE');

  // Group 5: Evaluation Logic & Engine
  const [targetField, setTargetField] = useState('product_metadata.product_name');
  const [evaluationType, setEvaluationType] = useState<EvaluationType>('PRESENCE');
  const [ruleParamsJson, setRuleParamsJson] = useState('{\n  "check_empty": true\n}');
  const [isActive, setIsActive] = useState(true);

  // Group 6: Statutory Audit & Extended Metadata
  const [sourceNote, setSourceNote] = useState('FSS (Labelling and Display) Regulations, 2020, Gazette Notification.');
  const [contentStatus, setContentStatus] = useState('VERIFIED');
  const [moduleCorrected, setModuleCorrected] = useState('N');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jsonSyntaxValid, setJsonSyntaxValid] = useState(true);

  const [modulesMap, setModulesMap] = useState<Record<string, { code: string; name: string; category: string }>>({});
  const [attributesList, setAttributesList] = useState<AttributeTaxonomyItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<FCSCategoryItem[]>([]);

  useEffect(() => {
    setModulesMap(getStoredModules());
    setAttributesList(getStoredAttributes());
    setCategoriesList(getStoredCategories());
  }, []);

  useEffect(() => {
    if (ruleToEdit) {
      setProvisionalId(ruleToEdit.provisional_rule_id || `TMP-CUSTOM-${defaultSuffix}`);
      setOriginalId(ruleToEdit.original_rule_id || ruleToEdit.rule_id || `CUSTOM-RULE-${defaultSuffix}`);
      setRegulatoryBody(ruleToEdit.regulatory_body || 'FSSAI');
      setModuleId(ruleToEdit.module_id || ruleToEdit.module_code || 'LM-M01');
      setChecklist(ruleToEdit.checklist || ruleToEdit.category || 'Product Identity Checklist');
      setAttributeId(ruleToEdit.attribute_id || ruleToEdit.target_attribute_id || 'ATTR-001');
      setRegulationRef(ruleToEdit.regulation_reference || ruleToEdit.regulation_clause || 'FSS (Labelling & Display) Regulations 2020');
      setWhatShouldBeThere(ruleToEdit.what_should_be_there || '');
      setWhy(ruleToEdit.why || ruleToEdit.why_should_it_be_there || '');
      setValidationCheck(ruleToEdit.validation_check || ruleToEdit.check_instruction || '');
      setNonComplianceConsequence(ruleToEdit.non_compliance_consequence || ruleToEdit.failure_impact || '');
      setCorrectiveAction(ruleToEdit.corrective_action || '');
      setSeverity(ruleToEdit.severity || 'CRITICAL');

      const appFcs = (ruleToEdit.applicable_fcs_codes || ['ALL']).join(', ');
      setApplicableFcsText(appFcs);
      setSelectedApplicableFcs(ruleToEdit.applicable_fcs_codes?.[0] || 'ALL');

      const exFcs = (ruleToEdit.excluded_fcs_codes || []).join(', ');
      setExcludedFcsText(exFcs);
      setSelectedExcludedFcs(ruleToEdit.excluded_fcs_codes?.[0] || 'NONE');

      setTargetField(ruleToEdit.target_field || 'product_metadata.product_name');
      setEvaluationType(ruleToEdit.evaluation_type || 'PRESENCE');
      setRuleParamsJson(JSON.stringify(ruleToEdit.rule_parameters || { check_empty: true }, null, 2));
      setIsActive(ruleToEdit.is_active ?? true);
      setSourceNote(ruleToEdit.source_note || 'FSS (Labelling and Display) Regulations, 2020, Gazette Notification.');
      setContentStatus(ruleToEdit.content_status || 'VERIFIED');
      setModuleCorrected(ruleToEdit.module_corrected || 'N');
    } else {
      setProvisionalId(`TMP-CUSTOM-${defaultSuffix}`);
      setOriginalId(`CUSTOM-RULE-${defaultSuffix}`);
    }
  }, [ruleToEdit]);

  const handleJsonChange = (val: string) => {
    setRuleParamsJson(val);
    try {
      JSON.parse(val);
      setJsonSyntaxValid(true);
    } catch {
      setJsonSyntaxValid(false);
    }
  };

  const handleApplicableDropdownChange = (code: string) => {
    setSelectedApplicableFcs(code);
    if (code === 'ALL') {
      setApplicableFcsText('ALL');
    } else {
      const currentList = applicableFcsText.split(',').map((s) => s.trim()).filter((s) => Boolean(s) && s !== 'ALL');
      if (!currentList.includes(code)) {
        currentList.push(code);
      }
      setApplicableFcsText(currentList.join(', '));
    }
  };

  const handleExcludedDropdownChange = (code: string) => {
    setSelectedExcludedFcs(code);
    if (code === 'NONE') {
      setExcludedFcsText('');
    } else {
      const currentList = excludedFcsText.split(',').map((s) => s.trim()).filter(Boolean);
      if (!currentList.includes(code)) {
        currentList.push(code);
      }
      setExcludedFcsText(currentList.join(', '));
    }
  };

  const handleModuleChange = (modKey: string) => {
    setModuleId(modKey);
    const modObj = modulesMap[modKey];
    if (modObj) {
      setChecklist(`${modObj.name} Checklist`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!originalId.trim()) {
      setErrorMessage('Original Rule ID is mandatory.');
      return;
    }
    if (!whatShouldBeThere.trim()) {
      setErrorMessage('Statutory Requirement ("What Should Be There") is mandatory.');
      return;
    }

    let parsedParams = {};
    try {
      parsedParams = JSON.parse(ruleParamsJson);
    } catch {
      setErrorMessage('Invalid JSON syntax in Rule Parameters field.');
      return;
    }

    const appCodes = applicableFcsText.split(',').map((s) => s.trim()).filter(Boolean);
    const exCodes = excludedFcsText.split(',').map((s) => s.trim()).filter(Boolean);

    const newRule: FSSAIRuleRecord = {
      provisional_rule_id: provisionalId.trim() || `TMP-CUSTOM-${Date.now().toString().slice(-6)}`,
      original_rule_id: originalId.trim() || `CUSTOM-RULE-${Date.now().toString().slice(-6)}`,
      regulatory_body: regulatoryBody,
      module_id: moduleId,
      checklist: checklist.trim() || 'Standard Compliance Checklist',
      attribute_id: attributeId,
      regulation_reference: regulationRef.trim() || 'FSS (Labelling & Display) Regulations 2020',
      what_should_be_there: whatShouldBeThere.trim(),
      why: why.trim(),
      validation_check: validationCheck.trim(),
      non_compliance_consequence: nonComplianceConsequence.trim(),
      corrective_action: correctiveAction.trim(),
      severity,
      applicable_fcs_codes: appCodes.length > 0 ? appCodes : ['ALL'],
      excluded_fcs_codes: exCodes,
      target_field: targetField.trim() || 'product_metadata.product_name',
      evaluation_type: evaluationType,
      rule_parameters: parsedParams,
      is_active: isActive,
      source_note: sourceNote.trim(),
      content_status: contentStatus.trim() || 'VERIFIED',
      module_corrected: moduleCorrected.trim() || 'N',
      // Backward compatibility aliases
      rule_id: originalId.trim() || `CUSTOM-RULE-${Date.now().toString().slice(-6)}`,
      category: checklist.trim(),
      regulation_clause: regulationRef.trim(),
      check_instruction: validationCheck.trim(),
      failure_impact: nonComplianceConsequence.trim(),
    };

    addOrUpdateDynamicRule(newRule, ruleToEdit?.original_rule_id || ruleToEdit?.provisional_rule_id);
    onRuleSaved(newRule);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-xs animate-fade-in pb-16">
      {/* Top Header Card */}
      <div className="relative overflow-hidden p-6 rounded-3xl border border-white/[0.08] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ background: 'linear-gradient(135deg, rgba(8,12,26,0.98) 0%, rgba(14,8,30,0.98) 100%)' }}>
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3.5 relative z-10">
          <button
            type="button"
            onClick={onCancel}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all cursor-pointer"
            title="Back to Rules Repository"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/12 text-emerald-400 border border-emerald-500/25">
                {isEditing ? 'UPDATE STATUTORY RULE' : 'CREATE NEW STATUTORY RULE'}
              </span>
              <span className="text-slate-500 font-mono text-[11px]">18-Field FSSAIRuleRecord Schema</span>
            </div>
            <h1 className="text-xl font-black text-white mt-1 flex items-center gap-2">
              <LogoSymbol size="sm" pulse glow />
              {isEditing ? `Edit Rule: ${originalId}` : 'New FSSAI Statutory Compliance Rule'}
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
            className="relative overflow-hidden flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all hover:-translate-y-0.5 shadow-glow-emerald"
            style={{ background: 'linear-gradient(135deg, #059669, #10B981)' }}
          >
            <div className="animate-shimmer absolute inset-0 pointer-events-none" />
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save & Commit Rule' : 'Add Rule to DB'}</span>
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

      {/* 18-Field Form Sections */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* SECTION 1: IDENTIFIERS & TAXONOMY */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center text-emerald-400 font-bold text-xs">
                01
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Rule Identifiers & Taxonomy Classification</h3>
                <p className="text-[11px] text-slate-400">Fields 1..5: Provisional ID, Original ID, Module LM-M01..M30, Checklist, Attribute ATTR-001..114</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">Group 1</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Field 1: Statutory Rule ID */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                1. Statutory Rule ID <span className="text-rose-400 font-bold">*</span> <span className="text-slate-500 font-normal font-mono">(e.g. PI-001 or NUTR-012)</span>
              </label>
              <input
                type="text"
                value={originalId}
                onChange={(e) => {
                  setOriginalId(e.target.value);
                  setProvisionalId(e.target.value);
                }}
                placeholder="PI-001 or CUSTOM-001"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Field 2: Statutory Authority */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                2. Statutory Regulatory Body <span className="text-rose-400 font-bold">*</span>
              </label>
              <select
                value={regulatoryBody}
                onChange={(e) => setRegulatoryBody(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-purple-300 font-bold focus:outline-none focus:border-purple-500 cursor-pointer"
              >
                <option value="FSSAI">FSSAI (Food Safety & Standards Authority of India)</option>
                <option value="AGMARK">AGMARK (Agricultural Grading & Marketing)</option>
                <option value="BIS">BIS (Bureau of Indian Standards)</option>
                <option value="Legal Metrology">Legal Metrology (LMPC Packaged Commodities)</option>
                <option value="EIC">EIC (Export Inspection Council)</option>
                <option value="APEDA">APEDA (Agricultural & Processed Food Exports)</option>
                <option value="MPEDA">MPEDA (Marine Products Export Development)</option>
                <option value="Spices Board">Spices Board India</option>
                <option value="Tea Board">Tea Board India</option>
                <option value="Coffee Board">Coffee Board India</option>
                <option value="Coconut Development Board">Coconut Development Board</option>
                <option value="AQCS">AQCS (Animal Quarantine & Certification Services)</option>
                <option value="DPPQS">DPPQS (Plant Quarantine & Inspection)</option>
                <option value="Ministry of AYUSH">Ministry of AYUSH</option>
              </select>
            </div>

            {/* Field 3: Module ID */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                3. Compliance Module <span className="text-rose-400 font-bold">*</span>
              </label>
              <select
                value={moduleId}
                onChange={(e) => handleModuleChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 font-medium focus:outline-none focus:border-violet-500 cursor-pointer"
              >
                {Object.values(modulesMap).map((m) => (
                  <option key={m.code} value={m.code} className="bg-slate-900">
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Field 4: Checklist */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                4. Checklist Category Name
              </label>
              <input
                type="text"
                value={checklist}
                onChange={(e) => setChecklist(e.target.value)}
                placeholder="Product Identity Checklist"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Field 5: Attribute ID */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                5. Master Attribute ID <span className="text-slate-500 font-normal font-mono">(Taxonomy)</span>
              </label>
              <select
                value={attributeId}
                onChange={(e) => {
                  setAttributeId(e.target.value);
                  const matched = attributesList.find(a => a.id === e.target.value);
                  if (matched) setTargetField(matched.jsonPath);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                {attributesList.map((attr) => (
                  <option key={attr.id} value={attr.id} className="bg-slate-900 font-mono">
                    {attr.id} — {attr.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 2: STATUTORY LEGAL FOUNDATION */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-500/12 border border-violet-500/25 flex items-center justify-center text-violet-400 font-bold text-xs">
                02
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Official Statutory Legal Foundation & Rationale</h3>
                <p className="text-[11px] text-slate-400">Fields 6..8: Official Gazette Reference, Mandatory Requirement Text, Public Health Rationale</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">Group 2</span>
          </div>

          <div className="space-y-4">
            {/* Field 6: Regulation Reference */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                6. FSSAI Regulation Citation Reference <span className="text-rose-400 font-bold">*</span>
              </label>
              <input
                type="text"
                value={regulationRef}
                onChange={(e) => setRegulationRef(e.target.value)}
                placeholder="FSS (Labelling and Display) Regulations, 2020 – Regulation 5(1)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Field 7: What Should Be There */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                7. What Should Be There <span className="text-rose-400 font-bold">*</span> <span className="text-slate-500 font-normal">(Mandatory Legal Standard Benchmark)</span>
              </label>
              <textarea
                rows={3}
                value={whatShouldBeThere}
                onChange={(e) => setWhatShouldBeThere(e.target.value)}
                placeholder="The common or generic name of the food shall be declared on the Principal Display Panel (PDP)..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-violet-500 leading-relaxed"
              />
            </div>

            {/* Field 8: Why */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                8. Regulatory & Consumer Protection Rationale
              </label>
              <input
                type="text"
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                placeholder="Prevents consumer deception regarding true nature and identity of food item."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: INSPECTION & REMEDIATION */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/12 border border-cyan-500/25 flex items-center justify-center text-cyan-400 font-bold text-xs">
                03
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Inspection Check & Corrective Action Plan</h3>
                <p className="text-[11px] text-slate-400">Fields 9..11: Validation Check, Non-Compliance Consequence, Corrective Remediation Action</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">Group 3</span>
          </div>

          <div className="space-y-4">
            {/* Field 9: Validation Check */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                9. Validation Check <span className="text-slate-500 font-normal">(Audit Inspector Instruction)</span>
              </label>
              <textarea
                rows={2}
                value={validationCheck}
                onChange={(e) => setValidationCheck(e.target.value)}
                placeholder="Verify that target_field is present, non-empty, and satisfies statutory criteria."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Field 10: Non Compliance Consequence */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  10. Non-Compliance Consequence <span className="text-slate-500 font-normal font-mono">(FSS Act 2006)</span>
                </label>
                <textarea
                  rows={2}
                  value={nonComplianceConsequence}
                  onChange={(e) => setNonComplianceConsequence(e.target.value)}
                  placeholder="Misbranded food under Section 23 of FSS Act 2006; penalty up to ₹3,00,000 under Section 52."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-rose-300 focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Field 11: Corrective Action */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  11. Corrective Action Plan <span className="text-slate-500 font-normal font-mono">(FBO Guidance)</span>
                </label>
                <textarea
                  rows={2}
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  placeholder="Update packaging artwork to display standardized common name on the Front of Pack PDP."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-emerald-300 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: RISK SEVERITY & FCS SCOPE */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-400 font-bold text-xs">
                04
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Risk Severity & FCS Food Category Scope</h3>
                <p className="text-[11px] text-slate-400">Fields 12..14: Risk Severity Rating, Applicable FCS Codes, Excluded FCS Codes</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">Group 4</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Field 12: Severity */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                12. Violation Severity <span className="text-rose-400 font-bold">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['CRITICAL', 'MAJOR', 'MINOR'] as RuleSeverity[]).map((sev) => {
                  const isSel = severity === sev;
                  const sevStyles: Record<string, string> = {
                    CRITICAL: isSel ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-glow-rose font-bold' : 'text-slate-400 border-white/[0.06]',
                    MAJOR:    isSel ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-glow-amber font-bold' : 'text-slate-400 border-white/[0.06]',
                    MINOR:    isSel ? 'bg-cyan-500/20  text-cyan-300  border-cyan-500/50  shadow-glow-cyan font-bold' : 'text-slate-400 border-white/[0.06]',
                  };
                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverity(sev)}
                      className={`py-2 rounded-xl text-xs border transition-all ${sevStyles[sev]}`}
                    >
                      {sev}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 13: Applicable FCS Codes */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                13. Applicable FCS Codes
              </label>
              <select
                value={selectedApplicableFcs}
                onChange={(e) => handleApplicableDropdownChange(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-emerald-300 mb-1.5 focus:outline-none cursor-pointer"
              >
                {FSSAI_FCS_CATEGORIES.map((cat) => (
                  <option key={cat.code} value={cat.code} className="bg-slate-900 text-xs">
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={applicableFcsText}
                onChange={(e) => setApplicableFcsText(e.target.value)}
                placeholder="ALL or 01.1.2, 01.5"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-white/[0.06] text-xs font-mono text-emerald-400 focus:outline-none"
              />
            </div>

            {/* Field 14: Excluded FCS Codes */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                14. Excluded FCS Codes
              </label>
              <select
                value={selectedExcludedFcs}
                onChange={(e) => handleExcludedDropdownChange(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-rose-300 mb-1.5 focus:outline-none cursor-pointer"
              >
                <option value="NONE">NONE — No Exclusions</option>
                {FSSAI_FCS_CATEGORIES.filter((c) => c.code !== 'ALL').map((cat) => (
                  <option key={cat.code} value={cat.code} className="bg-slate-900 text-xs">
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={excludedFcsText}
                onChange={(e) => setExcludedFcsText(e.target.value)}
                placeholder="e.g. 13.1, 14.2 (or blank)"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-white/[0.06] text-xs font-mono text-rose-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 5: EVALUATION LOGIC & PARAMETERS */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center text-emerald-400 font-bold text-xs">
                05
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Rule Execution Logic & JSON Parameters</h3>
                <p className="text-[11px] text-slate-400">Fields 15..18: Target Field Path, Evaluation Type, Rule Parameters JSON, Active Switch</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">Group 5</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Field 15: Target Field */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                15. Target Field Path <span className="text-rose-400 font-bold">*</span>
              </label>
              <input
                type="text"
                value={targetField}
                onChange={(e) => setTargetField(e.target.value)}
                placeholder="product_metadata.product_name"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono text-violet-300 focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* Field 16: Evaluation Type */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                16. Evaluation Type Operator <span className="text-rose-400 font-bold">*</span>
              </label>
              <select
                value={evaluationType}
                onChange={(e) => setEvaluationType(e.target.value as EvaluationType)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-emerald-300 font-mono focus:outline-none cursor-pointer"
              >
                <option value="PRESENCE">PRESENCE — Field Must Exist & Non-Empty</option>
                <option value="EQUALS">EQUALS — Field Must Equal Fixed Value</option>
                <option value="CONTAINS">CONTAINS — Substring / Array Inclusion</option>
                <option value="NOT_CONTAINS">NOT_CONTAINS — Prohibited Words</option>
                <option value="REGEX">REGEX — Regular Expression Pattern Match</option>
                <option value="RANGE">RANGE — Min / Max Numerical Limits</option>
                <option value="MATH_COMPARISON">MATH_COMPARISON — Calculated Macro Math</option>
                <option value="CUSTOM_CODE">CUSTOM_CODE — Modular Handler Function</option>
              </select>
            </div>

            {/* Field 18: Is Active Switch */}
            <div className="flex flex-col justify-between">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                18. Dynamic Audit State
              </label>
              <div
                onClick={() => setIsActive(!isActive)}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  isActive
                    ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300'
                    : 'bg-slate-950 border-white/[0.06] text-slate-500'
                }`}
              >
                <span className="font-bold text-xs flex items-center gap-1.5">
                  <CheckCircle className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-600'}`} />
                  {isActive ? 'Rule is ACTIVE (Audited)' : 'Rule is INACTIVE (Skipped)'}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-black ${isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
                  {isActive ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>

            {/* Field 17: Rule Parameters JSON */}
            <div className="md:col-span-3">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-slate-300">
                  17. Rule Parameters JSON Object
                </label>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                  jsonSyntaxValid ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
                }`}>
                  {jsonSyntaxValid ? 'JSON Syntax Valid ✓' : 'JSON Syntax Error ✗'}
                </span>
              </div>
              <textarea
                rows={4}
                value={ruleParamsJson}
                onChange={(e) => handleJsonChange(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-white/[0.08] text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* SECTION 6: STATUTORY AUDIT & EXTENDED METADATA */}
        <div className="p-6 rounded-2xl glass-card border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-pink-500/12 border border-pink-500/25 flex items-center justify-center text-pink-400 font-bold text-xs">
                06
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Statutory Source Notes &amp; Verification Audit</h3>
                <p className="text-[11px] text-slate-400">Fields 19..21: Official Gazette Citation Note, Content Verification Status, Module Correction Flag</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">Group 6</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Field 19: Source Note */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                19. Statutory Source Note &amp; Gazette Reference <span className="text-slate-500 font-normal">(Official Audit Reference)</span>
              </label>
              <textarea
                rows={2}
                value={sourceNote}
                onChange={(e) => setSourceNote(e.target.value)}
                placeholder="FSS (Labelling and Display) Regulations, 2020, Gazette Notification No. F. No. 1-94/FSSAI/SP(L&C)/2017..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-200 font-sans focus:outline-none focus:border-pink-500"
              />
            </div>

            {/* Field 20 & 21: Content Status & Module Corrected */}
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  20. Content Verification Status
                </label>
                <select
                  value={contentStatus}
                  onChange={(e) => setContentStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-emerald-300 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="VERIFIED">VERIFIED — Statutorily Validated</option>
                  <option value="NEEDS_REWRITE">NEEDS_REWRITE — Pending Review</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  21. Module Corrected Flag
                </label>
                <select
                  value={moduleCorrected}
                  onChange={(e) => setModuleCorrected(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-white/[0.08] text-xs text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="N">N — Standard Module</option>
                  <option value="Y">Y — Module Re-mapped</option>
                  <option value="N (new statutory rule)">N (new statutory rule)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Save Action Bar */}
        <div className="p-4 rounded-2xl glass-card border border-white/[0.06] flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
          >
            Cancel & Return
          </button>
          <button
            type="submit"
            className="relative overflow-hidden flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white transition-all hover:-translate-y-0.5 shadow-glow-emerald"
            style={{ background: 'linear-gradient(135deg, #059669, #10B981)' }}
          >
            <div className="animate-shimmer absolute inset-0 pointer-events-none" />
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Commit Changes & Save Rule' : 'Create & Save Rule to DB'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
