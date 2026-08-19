import React, { useState, useEffect } from 'react';
import { FSSAIRuleRecord, RuleSeverity, EvaluationType } from '../../types/fssaiRule';
import { addOrUpdateDynamicRule } from '../../lib/ruleStorage';
import { getStoredModules, getStoredAttributes } from '../../lib/taxonomyStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import {
  PlusCircle,
  Save,
  ArrowLeft,
  AlertTriangle,
  Scale,
  Code,
  Tag,
} from 'lucide-react';

interface AddRulePageProps {
  onRuleSaved: (newRule: FSSAIRuleRecord) => void;
  onCancel: () => void;
}

export const AddRulePage: React.FC<AddRulePageProps> = ({ onRuleSaved, onCancel }) => {
  const defaultSuffix = Date.now().toString().slice(-6);

  const [modules, setModules] = useState<Record<string, { code: string; name: string; category: string }>>({});
  const [attributes, setAttributes] = useState<AttributeTaxonomyItem[]>([]);

  useEffect(() => {
    setModules(getStoredModules());
    setAttributes(getStoredAttributes());
  }, []);

  const [provisionalId, setProvisionalId] = useState(`RULE-CUSTOM-${defaultSuffix}`);
  const [originalId, setOriginalId] = useState(`RULE-CUSTOM-${defaultSuffix}`);
  const [moduleId, setModuleId] = useState('LM-M01');
  const [checklist, setChecklist] = useState('Product Identity Checklist');
  const [attributeId, setAttributeId] = useState('ATTR-001');
  const [regulationRef, setRegulationRef] = useState('FSS (Labelling & Display) Regulations 2020 – Reg. 5(1)');
  const [whatShouldBeThere, setWhatShouldBeThere] = useState('');
  const [why, setWhy] = useState('Ensures consumer transparency and statutory food safety compliance.');
  const [validationCheck, setValidationCheck] = useState('Verify target field in label JSON payload against standard.');
  const [nonComplianceConsequence, setNonComplianceConsequence] = useState('Statutory non-compliance flag under FSSAI rules.');
  const [correctiveAction, setCorrectiveAction] = useState('Update product label packaging to comply with statutory FSSAI standard.');
  const [severity, setSeverity] = useState<RuleSeverity>('CRITICAL');
  const [applicableFcs, setApplicableFcs] = useState('ALL');
  const [excludedFcs, setExcludedFcs] = useState('');
  const [targetField, setTargetField] = useState('product_metadata.product_name');
  const [evaluationType, setEvaluationType] = useState<EvaluationType>('PRESENCE');
  const [ruleParamsJson, setRuleParamsJson] = useState('{\n  "check_empty": true\n}');
  const [isActive, setIsActive] = useState(true);
  const [sourceNote, setSourceNote] = useState('FSS (Labelling and Display) Regulations, 2020, Gazette Notification.');
  const [contentStatus, setContentStatus] = useState('VERIFIED');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!whatShouldBeThere.trim()) {
      setErrorMessage('Please specify statutory requirement.');
      return;
    }

    let parsedParams: Record<string, any> = {};
    try {
      if (ruleParamsJson.trim()) {
        parsedParams = JSON.parse(ruleParamsJson);
      }
    } catch {
      setErrorMessage('Rule parameters must be valid JSON.');
      return;
    }

    const cleanAppFcs = applicableFcs.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    const cleanExcFcs = excludedFcs.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);

    const newRule: FSSAIRuleRecord = {
      provisional_rule_id: originalId.trim(),
      original_rule_id: originalId.trim(),
      rule_id: originalId.trim(),
      module_id: moduleId,
      checklist: checklist,
      attribute_id: attributeId,
      target_field: targetField,
      evaluation_type: evaluationType,
      rule_parameters: parsedParams,
      what_should_be_there: whatShouldBeThere,
      why: why,
      validation_check: validationCheck,
      non_compliance_consequence: nonComplianceConsequence,
      corrective_action: correctiveAction,
      severity,
      applicable_fcs_codes: cleanAppFcs.length > 0 ? cleanAppFcs : ['ALL'],
      excluded_fcs_codes: cleanExcFcs,
      is_active: isActive,
      regulation_reference: regulationRef,
      source_note: sourceNote.trim(),
      content_status: contentStatus.trim() || 'VERIFIED',
    };

    addOrUpdateDynamicRule(newRule);
    onRuleSaved(newRule);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-white/[0.08] shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Back to Rules Database"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              Add Single Rule
            </h1>
            <p className="text-xs text-slate-400">
              Create a custom rule record mapped to your active modules and attributes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-rule-form"
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all shadow-glow-emerald cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save &amp; Activate Rule</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 text-xs flex items-center gap-2 animate-fade-in">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form id="add-rule-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/[0.08] space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/[0.06]">
            <Tag className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">1. Rule Identification &amp; Schema Mapping</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">
                Statutory Rule ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={originalId}
                onChange={(e) => {
                  setOriginalId(e.target.value);
                  setProvisionalId(e.target.value);
                }}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Severity Level</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as RuleSeverity)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold cursor-pointer"
              >
                <option value="CRITICAL">CRITICAL (30 Pts Penalty)</option>
                <option value="MAJOR">MAJOR (10 Pts Penalty)</option>
                <option value="MINOR">MINOR (5 Pts Penalty)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">
                Compliance Module ({Object.keys(modules).length})
              </label>
              <select
                value={moduleId}
                onChange={(e) => {
                  const mKey = e.target.value;
                  setModuleId(mKey);
                  const mObj = modules[mKey];
                  if (mObj) setChecklist(`${mObj.name} Checklist`);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-bold cursor-pointer"
              >
                {Object.values(modules).map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">
                Target Attribute ID ({attributes.length})
              </label>
              <select
                value={attributeId}
                onChange={(e) => {
                  const aId = e.target.value;
                  setAttributeId(aId);
                  const aObj = attributes.find((a) => a.id === aId);
                  if (aObj) setTargetField(aObj.jsonPath);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-indigo-300 font-bold cursor-pointer"
              >
                {attributes.map((attr) => (
                  <option key={attr.id} value={attr.id}>
                    {attr.id} — {attr.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Checklist Module Name</label>
              <input
                type="text"
                value={checklist}
                onChange={(e) => setChecklist(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: STATUTORY & LEGAL REQUIREMENTS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Scale className="w-4 h-4 text-cyan-400" />
            <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider">
              2. Statutory & Regulatory Legal Parameters (Fields 6..11)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Regulation Reference Citation</label>
              <input
                type="text"
                value={regulationRef}
                onChange={(e) => setRegulationRef(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Regulatory Rationale (Why)</label>
              <input
                type="text"
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">What Should Be There? (Statutory Requirement)</label>
            <textarea
              rows={3}
              value={whatShouldBeThere}
              onChange={(e) => setWhatShouldBeThere(e.target.value)}
              required
              placeholder="e.g. Mandatory statutory requirement for product name, ingredients descending weight, QUID %, etc."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-medium text-xs resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Validation Check (Audit Inspection Instruction)</label>
            <textarea
              rows={2}
              value={validationCheck}
              onChange={(e) => setValidationCheck(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-rose-400 font-bold mb-1 uppercase text-[10px]">Non-Compliance Consequence</label>
              <input
                type="text"
                value={nonComplianceConsequence}
                onChange={(e) => setNonComplianceConsequence(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-rose-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-emerald-400 font-bold mb-1 uppercase text-[10px]">Actionable Corrective Remediation</label>
              <input
                type="text"
                value={correctiveAction}
                onChange={(e) => setCorrectiveAction(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-medium"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: AUTOMATED ENGINE EXECUTION CONFIG */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Code className="w-4 h-4 text-indigo-400" />
            <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider">
              3. Automated Technical Engine Execution Config (Fields 13..17)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Applicable FCS Codes</label>
              <input
                type="text"
                value={applicableFcs}
                onChange={(e) => setApplicableFcs(e.target.value)}
                placeholder="ALL, 01.0, 01.1.2"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Excluded FCS Codes</label>
              <input
                type="text"
                value={excludedFcs}
                onChange={(e) => setExcludedFcs(e.target.value)}
                placeholder="13.1"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-rose-400 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Target Field Path</label>
              <input
                type="text"
                value={targetField}
                onChange={(e) => setTargetField(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Evaluation Operator</label>
              <select
                value={evaluationType}
                onChange={(e) => setEvaluationType(e.target.value as EvaluationType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-mono font-bold cursor-pointer"
              >
                <option value="PRESENCE">PRESENCE</option>
                <option value="RANGE">RANGE</option>
                <option value="REGEX">REGEX</option>
                <option value="ARRAY_DESCENDING">ARRAY_DESCENDING</option>
                <option value="QUID_CHECK">QUID_CHECK</option>
                <option value="ALLERGEN_CHECK">ALLERGEN_CHECK</option>
                <option value="INS_LOOKUP">INS_LOOKUP</option>
                <option value="NUTRITION_CALCULATION">NUTRITION_CALCULATION</option>
                <option value="RESTRICTED_WORDS">RESTRICTED_WORDS</option>
                <option value="FSSAI_LICENSE_CHECK">FSSAI_LICENSE_CHECK</option>
                <option value="FONT_SIZE_CHECK">FONT_SIZE_CHECK</option>
                <option value="SYMBOL_CHECK">SYMBOL_CHECK</option>
                <option value="RECIPE_RECONCILIATION">RECIPE_RECONCILIATION</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Rule Parameters (JSON Object Config)</label>
            <textarea
              rows={3}
              value={ruleParamsJson}
              onChange={(e) => setRuleParamsJson(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs resize-none"
            />
          </div>

          {/* Statutory Source Note & Content Verification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Statutory Source Note &amp; Gazette Reference</label>
              <textarea
                rows={2}
                value={sourceNote}
                onChange={(e) => setSourceNote(e.target.value)}
                placeholder="FSS (Labelling and Display) Regulations, 2020, Gazette Notification..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs resize-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Content Verification Status</label>
              <select
                value={contentStatus}
                onChange={(e) => setContentStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-bold text-xs cursor-pointer"
              >
                <option value="VERIFIED">VERIFIED</option>
                <option value="NEEDS_REWRITE">NEEDS_REWRITE</option>
              </select>
            </div>
          </div>
        </div>

        {/* BOTTOM SUBMIT ROW */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <label className="flex items-center gap-2.5 text-slate-200 font-black cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-emerald-500 cursor-pointer"
            />
            <span>Enable Rule Immediately (Is Active & Evaluated)</span>
          </label>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs border border-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-glow-emerald transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save & Publish Rule to Database</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
