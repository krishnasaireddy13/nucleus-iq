import React, { useState, useEffect } from 'react';
import { FSSAIRuleRecord, RuleSeverity, EvaluationType } from '../../types/fssaiRule';
import { X, Save, Scale, AlertTriangle, Code, Tag, Layers, Plus } from 'lucide-react';
import { getStoredModules, getStoredAttributes } from '../../lib/taxonomyStorage';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';

interface EditRuleModalProps {
  isOpen: boolean;
  rule: FSSAIRuleRecord | null;
  onClose: () => void;
  onSaveRule: (updatedRule: FSSAIRuleRecord) => void;
}

export const EditRuleModal: React.FC<EditRuleModalProps> = ({
  isOpen,
  rule,
  onClose,
  onSaveRule,
}) => {
  const [provisionalId, setProvisionalId] = useState('');
  const [originalId, setOriginalId] = useState('');
  const [regulatoryBody, setRegulatoryBody] = useState('FSSAI');
  const [moduleId, setModuleId] = useState('LM-M01');
  const [checklist, setChecklist] = useState('');
  const [attributeId, setAttributeId] = useState('ATTR-001');
  const [regulationRef, setRegulationRef] = useState('');
  const [whatShouldBeThere, setWhatShouldBeThere] = useState('');
  const [why, setWhy] = useState('');
  const [validationCheck, setValidationCheck] = useState('');
  const [nonComplianceConsequence, setNonComplianceConsequence] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState('');
  const [severity, setSeverity] = useState<RuleSeverity>('CRITICAL');
  const [applicableFcs, setApplicableFcs] = useState('ALL');
  const [excludedFcs, setExcludedFcs] = useState('');
  const [targetField, setTargetField] = useState('');
  const [evaluationType, setEvaluationType] = useState<EvaluationType>('PRESENCE');
  const [ruleParamsJson, setRuleParamsJson] = useState('{}');
  const [isActive, setIsActive] = useState(true);
  const [sourceNote, setSourceNote] = useState('');
  const [contentStatus, setContentStatus] = useState('VERIFIED');

  const [modulesMap, setModulesMap] = useState<Record<string, { code: string; name: string; category: string }>>({});
  const [attributesList, setAttributesList] = useState<AttributeTaxonomyItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      setModulesMap(getStoredModules());
      setAttributesList(getStoredAttributes());
    }
  }, [isOpen]);

  useEffect(() => {
    if (rule) {
      setProvisionalId(rule.provisional_rule_id || `TMP-CUSTOM-${Date.now().toString().slice(-6)}`);
      setOriginalId(rule.original_rule_id || rule.rule_id || `CUSTOM-RULE-${Date.now().toString().slice(-6)}`);
      setRegulatoryBody(rule.regulatory_body || 'FSSAI');
      setModuleId(rule.module_id || rule.module_code || 'LM-M01');
      setChecklist(rule.checklist || rule.category || 'Product Identity Checklist');
      setAttributeId(rule.attribute_id || rule.target_attribute_id || 'ATTR-001');
      setRegulationRef(rule.regulation_reference || rule.regulation_clause || 'FSS (Labelling & Display) Regulations 2020');
      setWhatShouldBeThere(rule.what_should_be_there || '');
      setWhy(rule.why || rule.why_should_it_be_there || '');
      setValidationCheck(rule.validation_check || rule.check_instruction || '');
      setNonComplianceConsequence(rule.non_compliance_consequence || rule.failure_impact || '');
      setCorrectiveAction(rule.corrective_action || '');
      setSeverity(rule.severity || 'CRITICAL');
      setApplicableFcs((rule.applicable_fcs_codes || [rule.fcs_category_prefix || 'ALL']).join(', '));
      setExcludedFcs((rule.excluded_fcs_codes || []).join(', '));
      setTargetField(rule.target_field || 'product_metadata.product_name');
      setEvaluationType(rule.evaluation_type || 'PRESENCE');
      setRuleParamsJson(JSON.stringify(rule.rule_parameters || { check_empty: true }, null, 2));
      setIsActive(rule.is_active ?? true);
      setSourceNote(rule.source_note || 'FSS (Labelling and Display) Regulations, 2020, Gazette Notification.');
      setContentStatus(rule.content_status || 'VERIFIED');
    }
  }, [rule]);

  if (!isOpen || !rule) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalId.trim() || !whatShouldBeThere.trim()) return;

    let parsedParams = {};
    try {
      parsedParams = JSON.parse(ruleParamsJson);
    } catch {
      parsedParams = { raw: ruleParamsJson };
    }

    const appCodes = applicableFcs.split(',').map((s) => s.trim()).filter(Boolean);
    const exCodes = excludedFcs.split(',').map((s) => s.trim()).filter(Boolean);

    const updated: FSSAIRuleRecord = {
      ...rule,
      provisional_rule_id: provisionalId.trim() || `TMP-CUSTOM-${Date.now().toString().slice(-6)}`,
      original_rule_id: originalId.trim() || `CUSTOM-RULE-${Date.now().toString().slice(-6)}`,
      regulatory_body: regulatoryBody,
      module_id: moduleId,
      checklist: checklist.trim() || 'Standard Compliance Checklist',
      attribute_id: attributeId,
      regulation_reference: regulationRef.trim() || 'FSS Regulations Standard',
      what_should_be_there: whatShouldBeThere.trim(),
      why: why.trim(),
      validation_check: validationCheck.trim(),
      non_compliance_consequence: nonComplianceConsequence.trim(),
      corrective_action: correctiveAction.trim(),
      severity,
      applicable_fcs_codes: appCodes.length > 0 ? appCodes : ['ALL'],
      excluded_fcs_codes: exCodes,
      target_field: targetField.trim(),
      evaluation_type: evaluationType,
      rule_parameters: parsedParams,
      is_active: isActive,
      source_note: sourceNote.trim(),
      content_status: contentStatus.trim() || 'VERIFIED',
      // Compatibility aliases
      rule_id: originalId.trim(),
      category: checklist.trim(),
      regulation_clause: regulationRef.trim(),
      check_instruction: validationCheck.trim(),
      failure_impact: nonComplianceConsequence.trim(),
    };

    onSaveRule(updated);
    onClose();
  };

  const isCreatingNew = (rule.original_rule_id || '').startsWith('CUSTOM') || (rule.original_rule_id || '').startsWith('NEW');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-xs">
        {/* Pinned Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center space-x-2">
            {isCreatingNew ? (
              <Plus className="w-5 h-5 text-emerald-400" />
            ) : (
              <Scale className="w-5 h-5 text-cyan-400" />
            )}
            <h2 className="text-lg font-extrabold text-white font-outfit">
              {isCreatingNew ? 'Add Single FSSAI Statutory Rule Record' : `Edit FSSAIRuleRecord (${originalId})`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="rule-edit-modal-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Rule Identifiers & Authority */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                placeholder="e.g. PI-001 or NUTR-012"
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Statutory Authority</label>
              <select
                value={regulatoryBody}
                onChange={(e) => setRegulatoryBody(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-purple-300 font-bold cursor-pointer"
              >
                <option value="FSSAI">FSSAI</option>
                <option value="AGMARK">AGMARK</option>
                <option value="BIS">BIS</option>
                <option value="Legal Metrology">Legal Metrology</option>
                <option value="EIC">EIC</option>
                <option value="APEDA">APEDA</option>
                <option value="MPEDA">MPEDA</option>
                <option value="Spices Board">Spices Board</option>
                <option value="Tea Board">Tea Board</option>
                <option value="Coffee Board">Coffee Board</option>
                <option value="Coconut Development Board">Coconut Development Board</option>
                <option value="AQCS">AQCS (Animal Quarantine)</option>
                <option value="DPPQS">DPPQS (Plant Quarantine)</option>
                <option value="Ministry of AYUSH">Ministry of AYUSH</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as RuleSeverity)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold cursor-pointer"
              >
                <option value="CRITICAL">CRITICAL (30 Pts)</option>
                <option value="MAJOR">MAJOR (10 Pts)</option>
                <option value="MINOR">MINOR (5 Pts)</option>
              </select>
            </div>
          </div>

          {/* Module & Attribute Taxonomy */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Module ID</label>
              <select
                value={moduleId}
                onChange={(e) => {
                  setModuleId(e.target.value);
                  const mObj = modulesMap[e.target.value];
                  if (mObj) setChecklist(`${mObj.name} Checklist`);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-bold cursor-pointer"
              >
                {Object.values(modulesMap).map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Target Attribute ID</label>
              <select
                value={attributeId}
                onChange={(e) => {
                  setAttributeId(e.target.value);
                  const attrObj = attributesList.find((a) => a.id === e.target.value);
                  if (attrObj) setTargetField(attrObj.jsonPath);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-indigo-300 font-bold cursor-pointer"
              >
                {attributesList.map((attr) => (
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
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
              />
            </div>
          </div>

          {/* FCS Codes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Applicable FCS Codes (e.g. ALL, 01.0, 01.1.2)</label>
              <input
                type="text"
                value={applicableFcs}
                onChange={(e) => setApplicableFcs(e.target.value)}
                placeholder="ALL or comma-separated FCS prefixes"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Excluded FCS Codes (e.g. 13.1)</label>
              <input
                type="text"
                value={excludedFcs}
                onChange={(e) => setExcludedFcs(e.target.value)}
                placeholder="Comma-separated excluded FCS prefixes"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-rose-400 font-mono"
              />
            </div>
          </div>

          {/* Regulation & Requirement */}
          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Regulation Reference Citation</label>
            <input
              type="text"
              value={regulationRef}
              onChange={(e) => setRegulationRef(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-medium"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">What Should Be There? (Statutory Requirement)</label>
            <textarea
              rows={2}
              value={whatShouldBeThere}
              onChange={(e) => setWhatShouldBeThere(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Why? (Regulatory Rationale)</label>
            <textarea
              rows={2}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Validation Check (Audit Instruction)</label>
            <textarea
              rows={2}
              value={validationCheck}
              onChange={(e) => setValidationCheck(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-rose-400 font-bold mb-1 uppercase text-[10px]">Non-Compliance Consequence</label>
              <textarea
                rows={2}
                value={nonComplianceConsequence}
                onChange={(e) => setNonComplianceConsequence(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs resize-none"
              />
            </div>

            <div>
              <label className="block text-emerald-400 font-bold mb-1 uppercase text-[10px]">Corrective Action Remediation</label>
              <textarea
                rows={2}
                value={correctiveAction}
                onChange={(e) => setCorrectiveAction(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs resize-none"
              />
            </div>
          </div>

          {/* Engine Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Target Field Path (Dot Notation)</label>
              <input
                type="text"
                value={targetField}
                onChange={(e) => setTargetField(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Evaluation Operator</label>
              <select
                value={evaluationType}
                onChange={(e) => setEvaluationType(e.target.value as EvaluationType)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-bold font-mono cursor-pointer"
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
            <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Rule Parameters (JSON)</label>
            <textarea
              rows={3}
              value={ruleParamsJson}
              onChange={(e) => setRuleParamsJson(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs resize-none"
            />
          </div>

          {/* Statutory Source Note & Content Verification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Statutory Source Note &amp; Gazette Citation</label>
              <textarea
                rows={2}
                value={sourceNote}
                onChange={(e) => setSourceNote(e.target.value)}
                placeholder="FSS (Labelling and Display) Regulations, 2020..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs resize-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1 uppercase text-[10px]">Content Verification Status</label>
              <select
                value={contentStatus}
                onChange={(e) => setContentStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-bold text-xs cursor-pointer"
              >
                <option value="VERIFIED">VERIFIED</option>
                <option value="NEEDS_REWRITE">NEEDS_REWRITE</option>
              </select>
            </div>
          </div>
        </form>

        {/* Pinned Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between shrink-0">
          <label className="flex items-center gap-2 text-slate-300 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-emerald-500 cursor-pointer"
            />
            <span>Rule Active &amp; Evaluated</span>
          </label>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="rule-edit-modal-form"
              className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-glow-emerald cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isCreatingNew ? 'Insert New Rule' : 'Save Changes to DB'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
