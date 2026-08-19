import React, { useState } from 'react';
import {
  Search, ShieldCheck, AlertOctagon, CheckCircle2, Info,
  Filter, BookOpen, AlertTriangle, ChevronRight, Hash, Layers
} from 'lucide-react';
import { FSSAI_ADDITIVES_DATABASE } from '../../data/fssaiAdditivesDatabase';
import { IN_FCS_CATEGORIES_REGISTRY } from '../../data/fcsCategoriesData';
import { AdditiveCheckResult, FoodAdditiveRecord } from '../../types/formulation';

export const AdditiveValidatorView: React.FC = () => {
  const [selectedFCSCode, setSelectedFCSCode] = useState<string>('14.1.4');
  const [selectedAdditiveINS, setSelectedAdditiveINS] = useState<string>('INS 211');
  const [dosageInputMgKg, setDosageInputMgKg] = useState<number>(100);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedAdditive = FSSAI_ADDITIVES_DATABASE.find((a) => a.insNumber === selectedAdditiveINS) || FSSAI_ADDITIVES_DATABASE[0];
  const selectedCategory = IN_FCS_CATEGORIES_REGISTRY.find((c) => c.code === selectedFCSCode) || IN_FCS_CATEGORIES_REGISTRY[0];

  // Evaluate statutory compliance
  const evaluateCompliance = (): AdditiveCheckResult => {
    const categoryPermit = selectedAdditive.permittedFCSCategories.find(
      (p) => p.fcsCode === selectedFCSCode || selectedFCSCode.startsWith(p.fcsCode)
    );

    if (!categoryPermit || categoryPermit.numericMPLmgKg === 0 || categoryPermit.maxPermittedLevel.toLowerCase().includes('prohibited')) {
      return {
        insNumber: selectedAdditive.insNumber,
        additiveName: selectedAdditive.additiveName,
        fcsCategoryCode: selectedFCSCode,
        fcsCategoryName: selectedCategory.name,
        inputDosageMgKg: dosageInputMgKg,
        permittedLimit: 'PROHIBITED',
        numericLimitMgKg: 0,
        status: 'PROHIBITED_IN_CATEGORY',
        mandatoryDeclarations: selectedAdditive.mandatoryLabelDeclarations,
        statutoryReference: selectedAdditive.fssaiSectionReference,
        remarks: `Additive ${selectedAdditive.insNumber} (${selectedAdditive.additiveName}) is strictly PROHIBITED in Food Category ${selectedFCSCode} under FSSAI Regulations.`,
      };
    }

    if (categoryPermit.numericMPLmgKg === null || categoryPermit.maxPermittedLevel.includes('GMP')) {
      return {
        insNumber: selectedAdditive.insNumber,
        additiveName: selectedAdditive.additiveName,
        fcsCategoryCode: selectedFCSCode,
        fcsCategoryName: selectedCategory.name,
        inputDosageMgKg: dosageInputMgKg,
        permittedLimit: 'GMP (Good Manufacturing Practice)',
        numericLimitMgKg: null,
        status: 'GMP_PERMITTED',
        mandatoryDeclarations: selectedAdditive.mandatoryLabelDeclarations,
        statutoryReference: selectedAdditive.fssaiSectionReference,
        remarks: `Permitted under GMP. Use minimum required quantity to achieve technological effect.`,
      };
    }

    const mpl = categoryPermit.numericMPLmgKg;
    const isExceeded = dosageInputMgKg > mpl;
    const complianceMargin = +(((mpl - dosageInputMgKg) / mpl) * 100).toFixed(1);

    return {
      insNumber: selectedAdditive.insNumber,
      additiveName: selectedAdditive.additiveName,
      fcsCategoryCode: selectedFCSCode,
      fcsCategoryName: selectedCategory.name,
      inputDosageMgKg: dosageInputMgKg,
      permittedLimit: categoryPermit.maxPermittedLevel,
      numericLimitMgKg: mpl,
      status: isExceeded ? 'EXCEEDS_MPL' : 'COMPLIANT',
      complianceMarginPercent: complianceMargin,
      mandatoryDeclarations: selectedAdditive.mandatoryLabelDeclarations,
      statutoryReference: selectedAdditive.fssaiSectionReference,
      remarks: isExceeded
        ? `NON-COMPLIANT: Dosage of ${dosageInputMgKg} mg/kg exceeds statutory MPL of ${mpl} mg/kg by ${Math.abs(complianceMargin)}%.`
        : `COMPLIANT: Dosage of ${dosageInputMgKg} mg/kg is within statutory MPL of ${mpl} mg/kg (${complianceMargin}% safety margin).`,
    };
  };

  const evalResult = evaluateCompliance();

  // Filtered additives list for directory search
  const filteredAdditives = FSSAI_ADDITIVES_DATABASE.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      item.insNumber.toLowerCase().includes(q) ||
      item.additiveName.toLowerCase().includes(q) ||
      item.functionalClass.some((f) => f.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 text-slate-900">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. DYNAMIC FCS & INS STATUTORY VALIDATOR BAR                  */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="enterprise-card p-5 sm:p-6 bg-white space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sky-600" />
            Food Additive &amp; INS/E-Number Statutory Validator
          </h3>
          <p className="text-xs text-slate-500">
            Cross-references Planned Dosage against FSSAI Appendix A &amp; CODEX GSFA Maximum Permitted Levels (MPLs).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
          {/* 1. Food Categorization System (FCS) Dropdown */}
          <div className="md:col-span-4 space-y-1">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-sky-600" />
              Target Food Category (IN-FCS)
            </label>
            <select
              value={selectedFCSCode}
              onChange={(e) => setSelectedFCSCode(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded bg-white text-slate-900 border border-slate-300 focus:border-sky-500 focus:outline-none"
            >
              {IN_FCS_CATEGORIES_REGISTRY.map((fcs) => (
                <option key={fcs.code} value={fcs.code}>
                  [{fcs.code}] {fcs.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Additive INS Selection */}
          <div className="md:col-span-5 space-y-1">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-sky-600" />
              Select Food Additive / INS Number
            </label>
            <select
              value={selectedAdditiveINS}
              onChange={(e) => setSelectedAdditiveINS(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded bg-white text-slate-900 border border-slate-300 focus:border-sky-500 focus:outline-none"
            >
              {FSSAI_ADDITIVES_DATABASE.map((add) => (
                <option key={add.insNumber} value={add.insNumber}>
                  {add.insNumber}: {add.additiveName} ({add.functionalClass.join(', ')})
                </option>
              ))}
            </select>
          </div>

          {/* 3. Input Dosage (mg/kg or ppm) */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Planned Dosage (mg/kg / ppm)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="any"
                value={dosageInputMgKg}
                onChange={(e) => setDosageInputMgKg(parseFloat(e.target.value) || 0)}
                className="w-full text-xs px-3 py-2 pr-14 rounded bg-white text-slate-900 font-mono font-bold border border-slate-300 focus:border-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2 text-[10px] font-bold text-slate-400 uppercase">
                mg/kg
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. INSTANT EVALUATION VERDICT CARD                           */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div
        className={`enterprise-card p-6 border-l-4 ${
          evalResult.status === 'COMPLIANT' || evalResult.status === 'GMP_PERMITTED'
            ? 'border-l-emerald-600 bg-emerald-50/40'
            : 'border-l-red-600 bg-red-50/40'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`p-2.5 rounded-lg ${
                evalResult.status === 'COMPLIANT' || evalResult.status === 'GMP_PERMITTED'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {evalResult.status === 'COMPLIANT' || evalResult.status === 'GMP_PERMITTED' ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <AlertOctagon className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-slate-900">
                  {evalResult.status === 'COMPLIANT' && 'STATUTORY VERDICT: PERMITTED & COMPLIANT'}
                  {evalResult.status === 'GMP_PERMITTED' && 'STATUTORY VERDICT: PERMITTED UNDER GMP'}
                  {evalResult.status === 'EXCEEDS_MPL' && 'STATUTORY VERDICT: EXCEEDS MAXIMUM PERMITTED LEVEL'}
                  {evalResult.status === 'PROHIBITED_IN_CATEGORY' && 'STATUTORY VERDICT: PROHIBITED IN CATEGORY'}
                </span>
                <span
                  className={`badge-corporate ${
                    evalResult.status === 'COMPLIANT' || evalResult.status === 'GMP_PERMITTED'
                      ? 'badge-success'
                      : 'badge-danger'
                  }`}
                >
                  {evalResult.status}
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1">{evalResult.remarks}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white px-4 py-2.5 rounded-lg border border-slate-200 font-mono text-xs shadow-xs">
            <div className="text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Planned Dosage</div>
              <div className="text-sm font-bold text-slate-900">{evalResult.inputDosageMgKg} mg/kg</div>
            </div>
            <div className="text-slate-300">|</div>
            <div className="text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Statutory Limit</div>
              <div className="text-sm font-bold text-emerald-700">{evalResult.permittedLimit}</div>
            </div>
          </div>
        </div>

        {/* Mandatory Declarations & Regulatory Reference */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-200 text-xs">
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1.5 shadow-xs">
            <div className="font-bold text-amber-800 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Mandatory Packaging Declarations
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-700 font-mono text-[11px]">
              {evalResult.mandatoryDeclarations.map((decl, i) => (
                <li key={i}>{decl}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1.5 shadow-xs">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-sky-600" />
              Statutory Gazette Reference
            </div>
            <p className="text-slate-600 font-mono text-[11px]">{evalResult.statutoryReference}</p>
            {selectedAdditive.adi_mg_per_kg_bw && (
              <div className="text-slate-500 text-[11px] pt-1">
                <span className="font-semibold text-slate-700">Acceptable Daily Intake (ADI):</span> {selectedAdditive.adi_mg_per_kg_bw}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. SEARCHABLE MASTER ADDITIVES REPOSITORY                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="enterprise-card p-5 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600" />
            FSSAI Appendix A &amp; CODEX GSFA Master Additive Directory
          </h4>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by INS or Class..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded bg-white text-slate-900 border border-slate-300 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredAdditives.map((add) => (
            <div
              key={add.insNumber}
              onClick={() => setSelectedAdditiveINS(add.insNumber)}
              className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                selectedAdditiveINS === add.insNumber
                  ? 'bg-sky-50 border-sky-300 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-sky-700 text-xs">{add.insNumber}</span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {add.permittedFCSCategories.length} Categories
                </span>
              </div>
              <div className="font-semibold text-slate-900 text-xs mt-1">{add.additiveName}</div>
              <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                {add.functionalClass.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
