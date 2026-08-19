import React, { useState } from 'react';
import { RegulatoryRule, RuleCategory, RuleSeverity, RuleType } from '../../types/fssai';
import { X, Plus, BookOpen, ShieldCheck, Check } from 'lucide-react';

interface AddRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRule: (rule: RegulatoryRule) => void;
}

export const AddRuleModal: React.FC<AddRuleModalProps> = ({ isOpen, onClose, onAddRule }) => {
  const [ruleCode, setRuleCode] = useState(`FSSAI_CUST_${Math.floor(100 + Math.random() * 900)}`);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clauseReference, setClauseReference] = useState('FSSAI Custom Auditor Rule 2026');
  const [category, setCategory] = useState<RuleCategory>('Labelling');
  const [severity, setSeverity] = useState<RuleSeverity>('MAJOR');
  const [ruleType, setRuleType] = useState<RuleType>('REGEX_MATCH');

  // Dynamic Rule Config Parameters
  const [regexPattern, setRegexPattern] = useState('^[A-Za-z0-9\\s]+$');
  const [targetField, setTargetField] = useState('fssaiLicenseNo');
  const [maxThreshold, setMaxThreshold] = useState<number>(10);
  const [nutrientKey, setNutrientKey] = useState('totalSugarsG');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !ruleCode) {
      alert('Please provide a Rule Code and Title.');
      return;
    }

    let ruleConfig: Record<string, any> = {};
    if (ruleType === 'REGEX_MATCH') {
      ruleConfig = { pattern: regexPattern, field: targetField };
    } else if (ruleType === 'MATH_CHECK') {
      ruleConfig = { maxThreshold, nutrientKey };
    } else if (ruleType === 'REQUIRED_FIELDS') {
      ruleConfig = { requiredField: targetField };
    }

    const newRule: RegulatoryRule = {
      ruleCode: ruleCode.trim().toUpperCase(),
      title: title.trim(),
      description: description.trim() || title.trim(),
      clauseReference: clauseReference.trim(),
      category,
      severity,
      ruleType,
      ruleConfig,
    };

    onAddRule(newRule);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-outfit">Add Custom FSSAI Regulatory Rule</h3>
              <p className="text-xs text-slate-400">Add dynamic regulatory compliance checks to the rules engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Rule Code *</label>
              <input
                type="text"
                value={ruleCode}
                onChange={(e) => setRuleCode(e.target.value)}
                placeholder="FSSAI_CUST_001"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Severity *</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as RuleSeverity)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="CRITICAL">CRITICAL (25 Point Penalty)</option>
                <option value="MAJOR">MAJOR (10 Point Penalty)</option>
                <option value="MINOR">MINOR (5 Point Penalty)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Rule Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Max Added Sugars Limit for Children Beverages"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed regulatory rationale and requirements..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RuleCategory)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Ingredients">Ingredients</option>
                <option value="Allergens">Allergens</option>
                <option value="Nutrition">Nutrition</option>
                <option value="Labelling">Labelling</option>
                <option value="Legal Metrology">Legal Metrology</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Rule Evaluation Type</label>
              <select
                value={ruleType}
                onChange={(e) => setRuleType(e.target.value as RuleType)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="REGEX_MATCH">REGEX_MATCH (Text Pattern)</option>
                <option value="MATH_CHECK">MATH_CHECK (Numeric Threshold)</option>
                <option value="REQUIRED_FIELDS">REQUIRED_FIELDS (Mandatory Field)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Clause Reference Citation</label>
            <input
              type="text"
              value={clauseReference}
              onChange={(e) => setClauseReference(e.target.value)}
              placeholder="e.g. FSSAI Notification 2026 Sec 4.1"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Dynamic Parameters based on Rule Type */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
              Rule Execution Parameters
            </span>

            {ruleType === 'REGEX_MATCH' && (
              <div className="space-y-2 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">Target Field Name</label>
                  <input
                    type="text"
                    value={targetField}
                    onChange={(e) => setTargetField(e.target.value)}
                    placeholder="fssaiLicenseNo or productName"
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Regex Pattern</label>
                  <input
                    type="text"
                    value={regexPattern}
                    onChange={(e) => setRegexPattern(e.target.value)}
                    placeholder="^[0-9]{14}$"
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
                  />
                </div>
              </div>
            )}

            {ruleType === 'MATH_CHECK' && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">Nutrient Field Key</label>
                  <select
                    value={nutrientKey}
                    onChange={(e) => setNutrientKey(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                  >
                    <option value="totalSugarsG">Total Sugars (g)</option>
                    <option value="addedSugarsG">Added Sugars (g)</option>
                    <option value="totalFatG">Total Fat (g)</option>
                    <option value="satFatG">Saturated Fat (g)</option>
                    <option value="transFatG">Trans Fat (g)</option>
                    <option value="sodiumMg">Sodium (mg)</option>
                    <option value="energyKcal">Energy (kcal)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Max Allowed Threshold</label>
                  <input
                    type="number"
                    value={maxThreshold}
                    onChange={(e) => setMaxThreshold(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                  />
                </div>
              </div>
            )}

            {ruleType === 'REQUIRED_FIELDS' && (
              <div className="text-xs">
                <label className="block text-slate-300 mb-1">Mandatory Field Name</label>
                <input
                  type="text"
                  value={targetField}
                  onChange={(e) => setTargetField(e.target.value)}
                  placeholder="e.g. customerCarePhone"
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold text-xs shadow-glow-emerald"
            >
              Add Custom FSSAI Rule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
