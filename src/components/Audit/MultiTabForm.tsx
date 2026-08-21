import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Layers,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  BookOpen,
  Info,
  ArrowUpDown,
  Check,
  HeartPulse,
  Award,
  Zap,
  Building,
  Scale,
  Cpu,
  BadgeAlert,
  Send,
  FileCheck2,
  ChevronDown
} from 'lucide-react';
import { FSSAILabelAuditPayload } from '../../types/fssaiAudit';

export function createBlankPayload(): FSSAILabelAuditPayload {
  return {
    product_metadata: {
      product_id: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
      product_name: '',
      brand_name: '',
      category: '',
      fcs_category_code: '01.0',
      fcs_category_name: '',
      target_consumer_group: 'General Adult',
      is_imported: false,
      country_of_origin: 'India',
    },
    geometry: {
      pdp_area_sq_cm: 0,
      total_surface_area_sq_cm: 0,
      is_small_pack: false,
      packaging_material_type: 'Flexible Multi-Layer Plastic',
    },
    symbols: {
      veg_non_veg: {
        type: 'Veg',
        shape: 'Circle',
        color: 'Green',
        size_mm: 4.0,
        is_on_pdp: true,
      },
    },
    recipe_formulation: {
      batch_size_kg: 0,
      basis: 'incoming_raw_weight',
      raw_components: [],
      added_water_kg: 0,
      water_retention_loss_pct: 0,
    },
    ingredients_panel: {
      header_text: 'Ingredients:',
      ingredient_list: [],
      added_water_pct: 0,
      flavouring_declaration: '',
      descending_order_valid: true,
    },
    allergens: {
      contains: [],
      is_bolded: false,
      cross_contact_statement: '',
    },
    nutritional_information: {
      heading: 'Nutritional Information',
      nutrition_basis: 'per 100g',
      serving_size: '',
      servings_per_pack: 0,
      per_100g_or_100ml: {
        energy_kcal: 0,
        protein_g: 0,
        carbohydrates_g: 0,
        total_sugars_g: 0,
        added_sugars_g: 0,
        total_fat_g: 0,
        saturated_fat_g: 0,
        trans_fat_g: 0,
        sodium_mg: 0,
      },
      per_serving_rda_pct: {
        energy_pct: 0,
        added_sugars_pct: 0,
        total_fat_pct: 0,
        sodium_pct: 0,
      },
    },
    fssai_and_logos: {
      fssai_license_number: '',
      is_license_format_valid: false,
      is_logo_on_pdp: true,
      category_logos: [],
    },
    traceability_and_legal: {
      net_quantity: '',
      batch_number: '',
      date_of_manufacture: '',
      best_before_expiry: '',
      mrp_inr: 0,
      manufacturer_details: {
        name: '',
        address: '',
        pincode: '',
      },
      consumer_care: {
        email: '',
        contact_no: '',
      },
    },
    claims_and_text: {
      claims: [],
      restricted_words_detected: [],
      trademark_disclaimer_present: false,
    },
    formatting: {
      general_font_height_mm: 2.0,
      net_quantity_font_height_mm: 4.0,
      language: ['English'],
    },
  };
}

interface MultiTabFormProps {
  payload: FSSAILabelAuditPayload;
  onChange: (updatedPayload: FSSAILabelAuditPayload) => void;
  onRunAudit: (payloadToAudit: FSSAILabelAuditPayload) => void;
}

const FCS_OPTIONS = [
  { code: '01.1.2', name: 'Dairy-based Drinks & Flavoured Milk', authority: 'FSSAI' },
  { code: '01.0', name: 'Dairy Products & Analogues (Butter, Ghee, Cheese)', authority: 'FSSAI / AGMARK' },
  { code: '02.0', name: 'Fats, Oils & Fat Emulsions (Edible Oils)', authority: 'FSSAI / AGMARK' },
  { code: '04.0', name: 'Fruits & Vegetables (Juices, Jams)', authority: 'FSSAI' },
  { code: '05.0', name: 'Confectionery, Cocoa Products & Chocolates', authority: 'FSSAI' },
  { code: '06.0', name: 'Cereal & Cereal Products (Bakery, Biscuits, Flour)', authority: 'FSSAI / BIS' },
  { code: '12.0', name: 'Salts, Spices, Soups, Sauces & Protein Isolates', authority: 'FSSAI / Spices Board' },
  { code: '13.0', name: 'Infant & Special Medical Purpose Nutrition', authority: 'FSSAI / BIS (Compulsory ISI)' },
  { code: '13.6', name: 'Health Supplements, Nutraceuticals & Prebiotics', authority: 'FSSAI' },
  { code: '14.1.4.1', name: 'Carbonated Water & Flavoured Soft Beverages', authority: 'FSSAI / BIS' },
  { code: '15.0', name: 'Ready-to-Eat Savoury Snacks & Protein Bars', authority: 'FSSAI' },
  { code: 'FCS-AYU-01', name: 'Ayush Aahar Classical Ayurvedic Formulations', authority: 'AYUSH / FSSAI' },
  { code: 'EXP-EIC-01', name: 'Marine & Processed Food Exports Consignment', authority: 'EIC / APEDA / MPEDA' }
];

export const MultiTabForm: React.FC<MultiTabFormProps> = ({
  payload,
  onChange,
  onRunAudit,
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);

  // New Ingredient Input State
  const [newIngName, setNewIngName] = useState('');
  const [newIngPct, setNewIngPct] = useState<number>(0);

  // New Claim Input State
  const [newClaim, setNewClaim] = useState('');

  const updateField = (path: string, value: any) => {
    setValidationError(null);
    const copy = JSON.parse(JSON.stringify(payload));
    const parts = path.split('.');
    let curr = copy;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!curr[parts[i]]) curr[parts[i]] = {};
      curr = curr[parts[i]];
    }
    curr[parts[parts.length - 1]] = value;
    onChange(copy);
  };

  const handleAddIngredient = () => {
    if (!newIngName.trim()) return;
    const currentList = payload.ingredients_panel?.ingredient_list || [];
    const updated = [
      ...currentList,
      {
        name: newIngName.trim(),
        incoming_weight_pct: newIngPct > 0 ? newIngPct : undefined,
        quid_declared_pct: undefined,
        ins_number: null,
        functional_class: null,
      }
    ];
    updateField('ingredients_panel.ingredient_list', updated);
    setNewIngName('');
    setNewIngPct(0);
  };

  const handleRemoveIngredient = (idx: number) => {
    const currentList = payload.ingredients_panel?.ingredient_list || [];
    updateField('ingredients_panel.ingredient_list', currentList.filter((_, i) => i !== idx));
  };

  const handleAutoSortDescending = () => {
    const currentList = [...(payload.ingredients_panel?.ingredient_list || [])];
    currentList.sort((a, b) => (b.incoming_weight_pct || 0) - (a.incoming_weight_pct || 0));
    updateField('ingredients_panel.ingredient_list', currentList);
  };

  const handleAddClaim = () => {
    if (!newClaim.trim()) return;
    const current = payload.claims_and_text?.claims || [];
    updateField('claims_and_text.claims', [...current, newClaim.trim()]);
    setNewClaim('');
  };

  const handleRemoveClaim = (idx: number) => {
    const current = payload.claims_and_text?.claims || [];
    updateField('claims_and_text.claims', current.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payload.product_metadata?.product_name || payload.product_metadata.product_name.trim().length < 2) {
      setValidationError('Product Standard Statutory Name is required (minimum 2 characters).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationError(null);
    onRunAudit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* TOP ACTIONS BAR                                               */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-2xs">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 font-outfit">
                Packaging Compliance Specification
              </h2>
              <span className="pill-badge pill-brand font-mono text-[9px]">ALL-IN-ONE</span>
            </div>
            <p className="text-xs text-slate-500">
              Complete single-page regulatory specification form covering all 159 master parameters.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onChange(createBlankPayload());
              setValidationError(null);
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-300 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Form</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-md shadow-blue-500/25 flex items-center gap-2 transition cursor-pointer active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Run Compliance Audit</span>
          </button>
        </div>
      </div>

      {/* Validation Error Alert */}
      {validationError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-xs shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold text-rose-900 block mb-0.5">Statutory Field Missing</span>
            <span>{validationError}</span>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* SECTION 1: PRODUCT & BRAND IDENTITY                           */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-outfit">Product &amp; Brand Identity</h3>
              <p className="text-[11px] text-slate-500">Statutory Product Name, FCS Category, Brand &amp; Country of Origin.</p>
            </div>
          </div>
          <span className="pill-badge pill-neutral font-mono text-[10px]">FSSAI Reg. 5(1)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Product Standard Statutory Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={payload.product_metadata?.product_name || ''}
              onChange={(e) => updateField('product_metadata.product_name', e.target.value)}
              placeholder="e.g. Standardized Flavoured Milk Drink"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Brand Name / Trademark
            </label>
            <input
              type="text"
              value={payload.product_metadata?.brand_name || ''}
              onChange={(e) => updateField('product_metadata.brand_name', e.target.value)}
              placeholder="e.g. NutriPure"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              FSSAI FCS Category Code
            </label>
            <select
              value={payload.product_metadata?.fcs_category_code || '01.0'}
              onChange={(e) => {
                const opt = FCS_OPTIONS.find(f => f.code === e.target.value);
                updateField('product_metadata.fcs_category_code', e.target.value);
                if (opt) {
                  updateField('product_metadata.fcs_category_name', opt.name);
                  updateField('product_metadata.category', opt.name);
                }
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            >
              {FCS_OPTIONS.map((fcs) => (
                <option key={fcs.code} value={fcs.code}>
                  FCS {fcs.code} — {fcs.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Country of Origin
            </label>
            <input
              type="text"
              value={payload.product_metadata?.country_of_origin || 'India'}
              onChange={(e) => updateField('product_metadata.country_of_origin', e.target.value)}
              placeholder="e.g. India"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Target Consumer Group
            </label>
            <select
              value={payload.product_metadata?.target_consumer_group || 'General Adult'}
              onChange={(e) => updateField('product_metadata.target_consumer_group', e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            >
              <option value="General Adult">General Adult</option>
              <option value="Infants (<24 months)">Infants (&lt;24 months)</option>
              <option value="Children">Children (&lt;12 years)</option>
              <option value="Pregnant & Lactating">Pregnant &amp; Lactating Women</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Front of Pack Marketing Tagline
            </label>
            <input
              type="text"
              value={(payload.product_metadata as any)?.fop_statement || ''}
              onChange={(e) => updateField('product_metadata.fop_statement', e.target.value)}
              placeholder="e.g. 100% Real Ingredients"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* SECTION 2: PACKAGING GEOMETRY & DIETARY SYMBOL                 */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-outfit">Geometry, Diet Symbol &amp; FSSAI License</h3>
              <p className="text-[11px] text-slate-500">Surface area, font thresholds, Veg/Non-Veg logo &amp; 14-digit FoSCoS License.</p>
            </div>
          </div>
          <span className="pill-badge pill-neutral font-mono text-[10px]">LMPC &amp; FSSAI Reg. 5(2)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              PDP Area (cm²)
            </label>
            <input
              type="number"
              value={payload.geometry?.pdp_area_sq_cm || ''}
              onChange={(e) => updateField('geometry.pdp_area_sq_cm', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 250"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Dietary Symbol Type
            </label>
            <select
              value={payload.symbols?.veg_non_veg?.type || 'Veg'}
              onChange={(e) => {
                const type = e.target.value as any;
                const shape = type === 'Veg' ? 'Circle' : type === 'Non-Veg' ? 'Triangle' : 'Cross';
                const color = type === 'Veg' ? 'Green' : type === 'Non-Veg' ? 'Brown' : 'Black';
                updateField('symbols.veg_non_veg.type', type);
                updateField('symbols.veg_non_veg.shape', shape);
                updateField('symbols.veg_non_veg.color', color);
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            >
              <option value="Veg">🌱 Veg (Green Circle inside Green Square)</option>
              <option value="Non-Veg">🍗 Non-Veg (Brown Triangle inside Brown Square)</option>
              <option value="Non-Food">⚠️ Non-Food (Black Cross)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Symbol Diameter (mm)
            </label>
            <input
              type="number"
              step="0.5"
              value={payload.symbols?.veg_non_veg?.size_mm || ''}
              onChange={(e) => updateField('symbols.veg_non_veg.size_mm', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 4.0"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              FSSAI 14-Digit License No.
            </label>
            <input
              type="text"
              maxLength={14}
              value={payload.fssai_and_logos?.fssai_license_number || ''}
              onChange={(e) => updateField('fssai_and_logos.fssai_license_number', e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="e.g. 10020011000123"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* SECTION 3: INGREDIENTS PANEL (QUID %)                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
              3
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-outfit">Ingredients Panel &amp; Quantitative Ingress (QUID %)</h3>
              <p className="text-[11px] text-slate-500">Descending weight declaration with auto-sort.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAutoSortDescending}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Auto-Sort Descending</span>
          </button>
        </div>

        {/* Add Ingredient Bar */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-7 text-xs">
            <label className="block font-bold text-slate-700 mb-1">Ingredient Name</label>
            <input
              type="text"
              value={newIngName}
              onChange={(e) => setNewIngName(e.target.value)}
              placeholder="e.g. Whole Milk Powder, Almonds, Cocoa Powder..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3 text-xs">
            <label className="block font-bold text-slate-700 mb-1">Weight Ingress (%)</label>
            <input
              type="number"
              value={newIngPct || ''}
              onChange={(e) => setNewIngPct(parseFloat(e.target.value) || 0)}
              placeholder="e.g. 45"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleAddIngredient}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Ingredient List Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-mono border-b border-slate-200">
              <tr>
                <th className="p-3 w-12">#</th>
                <th className="p-3">Declared Ingredient Name</th>
                <th className="p-3 w-32">Weight (%)</th>
                <th className="p-3 text-right w-16">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(payload.ingredients_panel?.ingredient_list || []).length > 0 ? (
                payload.ingredients_panel!.ingredient_list.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="p-3 font-bold text-slate-900">{item.name}</td>
                    <td className="p-3 font-mono font-bold text-emerald-600">
                      {item.incoming_weight_pct ? `${item.incoming_weight_pct}%` : '—'}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredient(idx)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400 text-xs italic">
                    No ingredients added yet. Enter items above in descending weight order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* SECTION 4: NUTRITIONAL INFORMATION PANEL (NIP)                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs">
              4
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-outfit">Nutritional Information Panel (NIP Matrix)</h3>
              <p className="text-[11px] text-slate-500">Statutory 100g/100ml nutrient table with Sodium and Atwater balance checks.</p>
            </div>
          </div>
          <span className="pill-badge pill-neutral font-mono text-[10px]">FSS Reg. 5(3)</span>
        </div>

        {/* Serving Size & Nutrition Basis */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nutrition Declared Basis</label>
            <input
              type="text"
              value={payload.nutritional_information?.nutrition_basis || 'per 100g'}
              onChange={(e) => updateField('nutritional_information.nutrition_basis', e.target.value)}
              placeholder="e.g. per 100g or per 100ml"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Serving Size</label>
            <input
              type="text"
              value={
                typeof payload.nutritional_information?.serving_size === 'string'
                  ? payload.nutritional_information.serving_size
                  : (payload.nutritional_information?.serving_size as any)?.serving_size_value
                  ? `${(payload.nutritional_information?.serving_size as any).serving_size_value} ${(payload.nutritional_information?.serving_size as any).serving_size_unit || 'g'}`
                  : ''
              }
              onChange={(e) => updateField('nutritional_information.serving_size', e.target.value)}
              placeholder="e.g. 25g or 200ml"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Servings per Pack</label>
            <input
              type="number"
              step="1"
              value={payload.nutritional_information?.servings_per_pack || ''}
              onChange={(e) => updateField('nutritional_information.servings_per_pack', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 8"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Nutrients Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Energy (kcal) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.energy_kcal ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.energy_kcal', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 450"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Protein (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.protein_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.protein_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 20"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Carbohydrates (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.carbohydrates_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.carbohydrates_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 40"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Total Sugars (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.total_sugars_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.total_sugars_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 15"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-rose-700 mb-1">Added Sugars (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.added_sugars_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.added_sugars_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 8"
              className="w-full px-3 py-2 bg-rose-50/50 border border-rose-300 rounded-xl text-rose-900 font-mono font-bold focus:bg-white focus:border-rose-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Total Fat (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.total_fat_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.total_fat_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 16"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Saturated Fat (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.1"
              value={payload.nutritional_information?.per_100g_or_100ml?.saturated_fat_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.saturated_fat_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 6"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-rose-700 mb-1">Trans Fat (g) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="0.01"
              value={payload.nutritional_information?.per_100g_or_100ml?.trans_fat_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.trans_fat_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 0.05"
              className="w-full px-3 py-2 bg-rose-50/50 border border-rose-300 rounded-xl text-rose-900 font-mono font-bold focus:bg-white focus:border-rose-600 focus:outline-none"
            />
          </div>

          {/* Sodium */}
          <div>
            <label className="block font-bold text-amber-800 mb-1">Sodium (mg) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              step="1"
              value={payload.nutritional_information?.per_100g_or_100ml?.sodium_mg ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.sodium_mg', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 180"
              className="w-full px-3 py-2 bg-amber-50/50 border border-amber-300 rounded-xl text-amber-900 font-mono font-bold focus:bg-white focus:border-amber-600 focus:outline-none"
            />
          </div>

          {/* Cholesterol */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Cholesterol (mg)</label>
            <input
              type="number"
              step="1"
              value={(payload.nutritional_information?.per_100g_or_100ml as any)?.cholesterol_mg ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.cholesterol_mg', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 10"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Dietary Fibre */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Dietary Fibre (g)</label>
            <input
              type="number"
              step="0.1"
              value={(payload.nutritional_information?.per_100g_or_100ml as any)?.dietary_fibre_g ?? ''}
              onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.dietary_fibre_g', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 3.5"
              className="w-full px-3 py-2 bg-slate-50/60 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* SECTION 5: TRACEABILITY & MARKETING CLAIMS                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs">
              5
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-outfit">Traceability, LMPC Declarations &amp; Claims</h3>
              <p className="text-[11px] text-slate-500">Net Quantity, MRP, Batch, Manufacturer Details &amp; Claims verification.</p>
            </div>
          </div>
          <span className="pill-badge pill-neutral font-mono text-[10px]">Legal Metrology &amp; Sec 53</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Net Quantity Declaration</label>
            <input
              type="text"
              value={payload.traceability_and_legal?.net_quantity || ''}
              onChange={(e) => updateField('traceability_and_legal.net_quantity', e.target.value)}
              placeholder="e.g. 200 g or 500 ml"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">MRP (INR, Incl. all taxes)</label>
            <input
              type="number"
              step="0.5"
              value={payload.traceability_and_legal?.mrp_inr || ''}
              onChange={(e) => updateField('traceability_and_legal.mrp_inr', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 50"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Batch / Lot Number</label>
            <input
              type="text"
              value={payload.traceability_and_legal?.batch_number || ''}
              onChange={(e) => updateField('traceability_and_legal.batch_number', e.target.value)}
              placeholder="e.g. B-2026-08"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-semibold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Manufacturer Name</label>
            <input
              type="text"
              value={payload.traceability_and_legal?.manufacturer_details?.name || ''}
              onChange={(e) => updateField('traceability_and_legal.manufacturer_details.name', e.target.value)}
              placeholder="e.g. NutriFit Foods Pvt Ltd"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">6-Digit Indian PIN Code</label>
            <input
              type="text"
              maxLength={6}
              value={payload.traceability_and_legal?.manufacturer_details?.pincode || ''}
              onChange={(e) => updateField('traceability_and_legal.manufacturer_details.pincode', e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="e.g. 560001"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Net Qty Font Height (mm)</label>
            <input
              type="number"
              step="0.5"
              value={payload.formatting?.net_quantity_font_height_mm || 4.0}
              onChange={(e) => updateField('formatting.net_quantity_font_height_mm', parseFloat(e.target.value) || 0)}
              placeholder="e.g. 4.0"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Claims Add */}
        <div className="pt-2 space-y-2 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700">
            On-Pack Marketing &amp; Health Claims (Audited against Section 53)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newClaim}
              onChange={(e) => setNewClaim(e.target.value)}
              placeholder="e.g. 100% Pure, High Protein, Ayurvedic..."
              className="flex-1 px-3.5 py-2 bg-slate-50/50 border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:bg-white focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddClaim}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Add Claim
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {(payload.claims_and_text?.claims || []).map((c, idx) => (
              <span key={idx} className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-2">
                <span>{c}</span>
                <button type="button" onClick={() => handleRemoveClaim(idx)} className="text-rose-500 hover:text-rose-700 cursor-pointer font-bold">×</button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* BOTTOM SUBMIT BUTTON                                          */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
        <button
          type="submit"
          className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm shadow-lg shadow-blue-500/25 transition cursor-pointer active:scale-95 inline-flex items-center gap-2"
        >
          <ShieldCheck className="w-5 h-5" />
          <span>Execute Statutory Compliance Audit</span>
        </button>
        <p className="text-[11px] text-slate-500">
          Runs real-time multi-authority verification against FSSAI, Legal Metrology, and BIS mandatory standards.
        </p>
      </div>
    </form>
  );
};
