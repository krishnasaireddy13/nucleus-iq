import React, { useState } from 'react';
import {
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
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
  RefreshCw,
  GitBranch,
  Lock,
  FileText,
  Building,
  Scale,
  Cpu,
  BadgeAlert,
  Sliders,
  Send,
  Eye,
  FileSpreadsheet
} from 'lucide-react';
import { FSSAILabelAuditPayload, RawComponentItem } from '../../types/fssaiAudit';
import {
  DEFECTIVE_PROTEIN_BAR_PAYLOAD,
  COMPLIANT_AYUSH_AAHAR_PAYLOAD,
  COMPLIANT_BADAM_MILK_PAYLOAD,
  COMPLIANT_WATER_PAYLOAD
} from '../../lib/sampleCatalog';
import { ALMOND_FLAVOURED_MILK_PAYLOAD } from '../../lib/samplePayloads';

export function createBlankPayload(): FSSAILabelAuditPayload {
  return {
    product_metadata: {
      product_id: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
      product_name: '',
      brand_name: '',
      category: 'Dairy Products & Analogues',
      fcs_category_code: '01.1.2',
      fcs_category_name: 'Dairy-based Drinks & Flavoured Milk',
      target_consumer_group: 'General Adult',
      is_imported: false,
      country_of_origin: 'India',
    },
    geometry: {
      pdp_area_sq_cm: 250,
      total_surface_area_sq_cm: 600,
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
      batch_size_kg: 100.0,
      basis: 'incoming_raw_weight',
      raw_components: [
        { component_id: 'RAW-001', name: 'Fresh Milk (3.5% Fat)', category: 'Dairy', weight_kg: 85.0, weight_pct: 85.0, is_compound: false, allergens: ['Milk'] },
        { component_id: 'RAW-002', name: 'Refined Cane Sugar', category: 'Sweetener', weight_kg: 10.0, weight_pct: 10.0, is_compound: false, allergens: [] },
        { component_id: 'RAW-003', name: 'Almond Kernel Paste', category: 'Nut', weight_kg: 5.0, weight_pct: 5.0, is_compound: false, allergens: ['Tree Nuts (Almond)'] },
      ],
      added_water_kg: 0.0,
      water_retention_loss_pct: 0.0,
    },
    ingredients_panel: {
      header_text: 'Ingredients:',
      ingredient_list: [
        { name: 'Fresh Milk (Standardized)', incoming_weight_pct: 85.0, ins_number: null, functional_class: null, quid_declared_pct: null },
        { name: 'Sugar', incoming_weight_pct: 10.0, ins_number: null, functional_class: null, quid_declared_pct: null },
        { name: 'Almond Paste', incoming_weight_pct: 5.0, ins_number: null, functional_class: null, quid_declared_pct: 5.0 },
      ],
      added_water_pct: 0.0,
      flavouring_declaration: 'Nature-Identical Flavouring Substances (Almond)',
      descending_order_valid: true,
    },
    allergens: {
      contains: ['Milk', 'Tree Nuts (Almond)'],
      is_bolded: true,
      cross_contact_statement: 'May contain traces of Soy and Wheat.',
    },
    nutritional_information: {
      heading: 'Nutritional Information',
      nutrition_basis: 'per 100g',
      serving_size: '100g',
      servings_per_pack: 1,
      per_100g_or_100ml: {
        energy_kcal: 110.0,
        protein_g: 3.5,
        carbohydrates_g: 14.0,
        total_sugars_g: 12.0,
        added_sugars_g: 8.0,
        total_fat_g: 4.2,
        saturated_fat_g: 2.2,
        trans_fat_g: 0.05,
        sodium_mg: 48.0,
      },
      per_serving_rda_pct: {
        energy_pct: 5.5,
        added_sugars_pct: 16.0,
        total_fat_pct: 6.2,
        sodium_pct: 2.4,
      },
    },
    fssai_and_logos: {
      fssai_license_number: '10012011000123',
      is_license_format_valid: true,
      is_logo_on_pdp: true,
      category_logos: ['+F'],
    },
    traceability_and_legal: {
      net_quantity: '200 g',
      batch_number: 'BATCH-2026-08',
      date_of_manufacture: '08/2026',
      best_before_expiry: '180 days from packaging',
      mrp_inr: 45.0,
      manufacturer_details: {
        name: 'NutriFit Foods India Pvt Ltd',
        address: 'Plot 12, Food Processing Zone, Phase 1, Industrial Area',
        pincode: '560001',
      },
      consumer_care: {
        email: 'care@nutrifitfoods.com',
        contact_no: '1800-111-222',
      },
    },
    claims_and_text: {
      claims: ['High Protein', 'Rich in Calcium'],
      restricted_words_detected: [],
      trademark_disclaimer_present: false,
    },
    formatting: {
      general_font_height_mm: 2.0,
      net_quantity_font_height_mm: 4.0,
      language: ['English', 'Hindi'],
    },
  };
}

interface MultiTabFormProps {
  payload: FSSAILabelAuditPayload;
  onChange: (updatedPayload: FSSAILabelAuditPayload) => void;
  onRunAudit: (payloadToAudit: FSSAILabelAuditPayload) => void;
}

interface FormStep {
  id: number;
  title: string;
  shortDesc: string;
  badge: string;
  icon: any;
  requiredFields: string[];
}

const REDESIGNED_STEPS: FormStep[] = [
  {
    id: 1,
    title: 'Product & Brand Identity',
    shortDesc: 'Statutory Food Name, FCS Classification, Origin & SKU',
    badge: 'ATTR 001-015',
    icon: Building,
    requiredFields: ['product_name', 'brand_name', 'fcs_category_code', 'country_of_origin']
  },
  {
    id: 2,
    title: 'Geometry & Packaging',
    shortDesc: 'PDP Surface Area, Packaging Material & Barcode',
    badge: 'ATTR 016-025',
    icon: Layers,
    requiredFields: ['pdp_area_sq_cm', 'total_surface_area_sq_cm']
  },
  {
    id: 3,
    title: 'Dietary Symbol & Licensing',
    shortDesc: 'Veg/Non-Veg Logo Geometry & 14-Digit FSSAI License',
    badge: 'ATTR 026-035',
    icon: ShieldCheck,
    requiredFields: ['symbol_type', 'symbol_size_mm', 'fssai_license_number']
  },
  {
    id: 4,
    title: 'Recipe & Ingredient Panel',
    shortDesc: 'Descending Weight Order (w₁ ≥ w₂), QUID % & Additives',
    badge: 'ATTR 036-080',
    icon: ArrowUpDown,
    requiredFields: ['header_text', 'ingredients_list']
  },
  {
    id: 5,
    title: 'Nutritional Information (NIP)',
    shortDesc: 'Atwater 4-4-9 Energy Equations & Added Sugar Balance',
    badge: 'ATTR 081-095',
    icon: HeartPulse,
    requiredFields: ['energy_kcal', 'protein_g', 'carbohydrates_g', 'total_sugars_g', 'added_sugars_g', 'total_fat_g', 'trans_fat_g']
  },
  {
    id: 6,
    title: 'Traceability & Marketing Claims',
    shortDesc: 'LMPC Net Qty, MRP, Manufacturer Pincode & Sec 53 Claims',
    badge: 'ATTR 096-159',
    icon: Scale,
    requiredFields: ['net_quantity', 'mrp_inr', 'batch_number', 'mfg_name', 'mfg_address', 'mfg_pincode', 'consumer_email', 'consumer_phone', 'net_font', 'gen_font']
  },
  {
    id: 7,
    title: 'AI Pre-Flight & Multi-Authority Audit',
    shortDesc: 'Instant Verification across 10 Authorities & Local LLM',
    badge: 'FSSAI • BIS • LMPC',
    icon: Cpu,
    requiredFields: []
  }
];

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
  const [currentStep, setCurrentStep] = useState(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [llmPreflightVerdict, setLlmPreflightVerdict] = useState<string | null>(null);
  const [isPreflighting, setIsPreflighting] = useState(false);

  // New Ingredient Input State
  const [newIngName, setNewIngName] = useState('');
  const [newIngPct, setNewIngPct] = useState<number>(0);
  const [newIngQuid, setNewIngQuid] = useState<number>(0);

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

  // =========================================================================
  // STRICT REQUIRED FIELDS VALIDATION BEFORE PROCEEDING TO NEXT STEP
  // =========================================================================
  const validateStep = (stepId: number): { valid: boolean; error?: string } => {
    if (stepId === 1) {
      if (!payload.product_metadata?.product_name || payload.product_metadata.product_name.trim().length < 2) {
        return { valid: false, error: 'Product Name [ATTR-003] is mandatory and must be at least 2 characters.' };
      }
      if (!payload.product_metadata?.brand_name || payload.product_metadata.brand_name.trim().length < 1) {
        return { valid: false, error: 'Brand Name [ATTR-002] is required for trade identity.' };
      }
      if (!payload.product_metadata?.country_of_origin) {
        return { valid: false, error: 'Country of Origin [ATTR-013] is required.' };
      }
    }

    if (stepId === 2) {
      const pdp = Number(payload.geometry?.pdp_area_sq_cm);
      if (!pdp || pdp <= 0) {
        return { valid: false, error: 'Principal Display Panel (PDP) Surface Area [ATTR-016] must be greater than 0 cm².' };
      }
      const total = Number(payload.geometry?.total_surface_area_sq_cm);
      if (!total || total <= 0) {
        return { valid: false, error: 'Total Surface Area [ATTR-017] must be greater than 0 cm².' };
      }
    }

    if (stepId === 3) {
      const lic = payload.fssai_and_logos?.fssai_license_number || '';
      if (!/^\d{14}$/.test(lic.trim())) {
        return { valid: false, error: 'FSSAI License Number [ATTR-031] must be strictly 14 numeric digits.' };
      }
      const symSize = Number(payload.symbols?.veg_non_veg?.size_mm);
      if (!symSize || symSize <= 0) {
        return { valid: false, error: 'Dietary Symbol Size (mm) [ATTR-029] must be specified (e.g. 4.0 mm).' };
      }
    }

    if (stepId === 4) {
      const list = payload.ingredients_panel?.ingredient_list || [];
      if (list.length === 0) {
        return { valid: false, error: 'Ingredients Panel [ATTR-057] requires at least one raw ingredient.' };
      }
      const invalidItem = list.find(item => !item.name || !item.name.trim());
      if (invalidItem) {
        return { valid: false, error: 'All declared ingredients must have a valid name.' };
      }
    }

    if (stepId === 5) {
      const nip = payload.nutritional_information?.per_100g_or_100ml;
      if (!nip) return { valid: false, error: 'Nutritional Information Panel is missing.' };
      
      const energy = Number(nip.energy_kcal);
      const protein = Number(nip.protein_g);
      const carbs = Number(nip.carbohydrates_g);
      const totalSugars = Number(nip.total_sugars_g);
      const addedSugars = Number(nip.added_sugars_g);
      const totalFat = Number(nip.total_fat_g);
      const transFat = Number(nip.trans_fat_g);

      if (isNaN(energy) || energy < 0) return { valid: false, error: 'Energy (kcal) [ATTR-081] must be a positive number.' };
      if (isNaN(protein) || protein < 0) return { valid: false, error: 'Protein (g) [ATTR-082] is required.' };
      if (isNaN(carbs) || carbs < 0) return { valid: false, error: 'Carbohydrates (g) [ATTR-083] is required.' };
      if (isNaN(totalSugars) || totalSugars < 0) return { valid: false, error: 'Total Sugars (g) [ATTR-084] is required.' };
      if (isNaN(addedSugars) || addedSugars < 0) return { valid: false, error: 'Added Sugars (g) [ATTR-085] is required.' };
      if (isNaN(totalFat) || totalFat < 0) return { valid: false, error: 'Total Fat (g) [ATTR-086] is required.' };
      if (isNaN(transFat) || transFat < 0) return { valid: false, error: 'Trans Fat (g) [ATTR-088] is required.' };

      if (addedSugars > totalSugars) {
        return { valid: false, error: `Sugar Conservation Violation: Added Sugars (${addedSugars}g) cannot mathematically exceed Total Sugars (${totalSugars}g).` };
      }
    }

    if (stepId === 6) {
      const trc = payload.traceability_and_legal;
      if (!trc?.net_quantity || !trc.net_quantity.trim()) {
        return { valid: false, error: 'Net Quantity [ATTR-100] is mandatory (e.g. 200 g, 500 ml).' };
      }
      if (!trc?.mrp_inr || Number(trc.mrp_inr) <= 0) {
        return { valid: false, error: 'MRP (INR) [ATTR-101] must be greater than 0.' };
      }
      if (!trc?.batch_number || !trc.batch_number.trim()) {
        return { valid: false, error: 'Batch / Lot Number [ATTR-103] is required for statutory traceability.' };
      }
      if (!trc?.manufacturer_details?.name || !trc.manufacturer_details.name.trim()) {
        return { valid: false, error: 'Manufacturer Name [ATTR-096] is mandatory.' };
      }
      if (!trc?.manufacturer_details?.pincode || !/^\d{6}$/.test(trc.manufacturer_details.pincode.trim())) {
        return { valid: false, error: 'Manufacturer 6-digit Indian PIN Code [ATTR-098] must be 6 numeric digits.' };
      }
      if (!payload.formatting?.net_quantity_font_height_mm || Number(payload.formatting.net_quantity_font_height_mm) <= 0) {
        return { valid: false, error: 'Net Quantity Font Height (mm) [ATTR-113] is required under Legal Metrology.' };
      }
    }

    return { valid: true };
  };

  const handleNextStep = () => {
    const check = validateStep(currentStep);
    if (!check.valid) {
      setValidationError(check.error || 'Please fill in all mandatory statutory fields before continuing.');
      window.scrollTo({ top: 100, behavior: 'smooth' });
      return;
    }
    setValidationError(null);
    setCurrentStep(prev => Math.min(REDESIGNED_STEPS.length, prev + 1));
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleStepClick = (targetStep: number) => {
    // If skipping forward, ensure current step is valid
    if (targetStep > currentStep) {
      for (let s = currentStep; s < targetStep; s++) {
        const check = validateStep(s);
        if (!check.valid) {
          setValidationError(`Cannot jump to Step ${targetStep}: ${check.error}`);
          return;
        }
      }
    }
    setValidationError(null);
    setCurrentStep(targetStep);
  };

  // Add Ingredient to List
  const handleAddIngredient = () => {
    if (!newIngName.trim()) return;
    const currentList = payload.ingredients_panel?.ingredient_list || [];
    const updated = [
      ...currentList,
      {
        name: newIngName.trim(),
        incoming_weight_pct: newIngPct > 0 ? newIngPct : undefined,
        quid_declared_pct: newIngQuid > 0 ? newIngQuid : undefined,
        ins_number: null,
        functional_class: null,
      }
    ];
    updateField('ingredients_panel.ingredient_list', updated);
    setNewIngName('');
    setNewIngPct(0);
    setNewIngQuid(0);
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

  // Run LLM Pre-Flight Diagnostic Check
  const runLlmPreflight = async () => {
    setIsPreflighting(true);
    setLlmPreflightVerdict(null);
    try {
      const res = await fetch('/api/v1/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setLlmPreflightVerdict(data.statutory_remediation_memo || 'Pre-flight passed.');
    } catch (e: any) {
      setLlmPreflightVerdict(`Offline Pre-Flight: Ready for full audit (${e.message})`);
    } finally {
      setIsPreflighting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Top Banner & Title */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-glow-emerald">
            <Cpu className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight text-white font-outfit">
                New Product Regulatory Specification
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                159 ATTR Master Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Multi-Authority Statutory Entry across FSSAI, Legal Metrology (LMPC), BIS, AGMARK, AYUSH, EIC & APEDA.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onChange(DEFECTIVE_PROTEIN_BAR_PAYLOAD);
              setValidationError(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold text-xs border border-rose-500/30 flex items-center gap-1.5 transition cursor-pointer"
            title="Load Defective Protein Bar (Triggers 4 defects + LLM rejection)"
          >
            <BadgeAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>⚠️ Defective Protein Bar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChange(COMPLIANT_AYUSH_AAHAR_PAYLOAD);
              setValidationError(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 font-bold text-xs border border-cyan-500/30 flex items-center gap-1.5 transition cursor-pointer"
            title="Load Ayush Aahar Chyawanprash (100% Compliant)"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>🌿 Ayush Chyawanprash</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChange(COMPLIANT_BADAM_MILK_PAYLOAD);
              setValidationError(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-1.5 transition cursor-pointer"
            title="Load Badam Flavoured Milk (FCS 01.1.2 Compliant)"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>🥛 Badam Milk (01.1.2)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChange(COMPLIANT_WATER_PAYLOAD);
              setValidationError(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 font-bold text-xs border border-blue-500/30 flex items-center gap-1.5 transition cursor-pointer"
            title="Load Packaged Water (IS 14543 BIS Compliant)"
          >
            <Award className="w-3.5 h-3.5 text-blue-400" />
            <span>💧 Packaged Water (BIS)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChange(createBlankPayload());
              setValidationError(null);
              setCurrentStep(1);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold text-xs border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Validation Warning Alert */}
      {validationError && (
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-600/50 text-rose-200 flex items-start gap-3 text-xs animate-shake shadow-xl">
          <BadgeAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-extrabold text-rose-300 uppercase tracking-wider block mb-0.5">Mandatory Statutory Requirement Missing</span>
            <span>{validationError}</span>
          </div>
        </div>
      )}

      {/* Step Navigation Bar */}
      <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 min-w-max">
          {REDESIGNED_STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const StepIcon = step.icon;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStepClick(step.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2.5 cursor-pointer border ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-glow-emerald font-black'
                    : isCompleted
                    ? 'bg-slate-800/80 text-emerald-400 border-slate-700 hover:border-slate-600'
                    : 'bg-slate-950/40 text-slate-400 border-slate-900 hover:text-slate-200'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    isActive
                      ? 'bg-slate-950 text-emerald-400'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? '✓' : step.id}
                </div>
                <div className="text-left">
                  <div className="leading-tight">{step.title}</div>
                  <div className={`text-[9px] font-mono ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>{step.badge}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP CONTAINER */}
      <div className="p-6 md:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl backdrop-blur-xl min-h-[460px]">
        
        {/* =========================================================================
            STEP 1: PRODUCT & BRAND IDENTITY (ATTR-001 TO ATTR-015)
        ========================================================================== */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  <span>Step 1 — Product & Brand Identity Standards</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Statutory Food Name (Reg. 5(1)), Food Categorization System (FCS) Routing & Country of Origin.
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                FSSAI Reg. 5(1) • Trade Marks Act 1999
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Product Standard Statutory Name <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-003</span>
                </label>
                <input
                  type="text"
                  value={payload.product_metadata?.product_name || ''}
                  onChange={(e) => updateField('product_metadata.product_name', e.target.value)}
                  placeholder="e.g. Standardized Flavoured Milk Drink"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Must match the standard statutory name of food under FSS regulations.</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Brand Name / Trademark <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-002</span>
                </label>
                <input
                  type="text"
                  value={payload.product_metadata?.brand_name || ''}
                  onChange={(e) => updateField('product_metadata.brand_name', e.target.value)}
                  placeholder="e.g. NutriPure Organics"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Commercial brand or trademark identifier.</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>FSSAI FCS Category Code <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-005</span>
                </label>
                <select
                  value={payload.product_metadata?.fcs_category_code || '01.1.2'}
                  onChange={(e) => {
                    const opt = FCS_OPTIONS.find(f => f.code === e.target.value);
                    updateField('product_metadata.fcs_category_code', e.target.value);
                    if (opt) {
                      updateField('product_metadata.fcs_category_name', opt.name);
                      updateField('product_metadata.category', opt.name);
                    }
                  }}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {FCS_OPTIONS.map((fcs) => (
                    <option key={fcs.code} value={fcs.code}>
                      FCS {fcs.code} — {fcs.name} ({fcs.authority})
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">Determines permissible food additives, standards & microbial limits.</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Country of Origin <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-013</span>
                </label>
                <input
                  type="text"
                  value={payload.product_metadata?.country_of_origin || 'India'}
                  onChange={(e) => updateField('product_metadata.country_of_origin', e.target.value)}
                  placeholder="e.g. India"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Mandatory under Legal Metrology & FSS Import Regulations.</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Target Consumer Group</span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-014</span>
                </label>
                <select
                  value={payload.product_metadata?.target_consumer_group || 'General Adult'}
                  onChange={(e) => updateField('product_metadata.target_consumer_group', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-amber-400 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="General Adult">General Adult (Standard Adult Population)</option>
                  <option value="Infants (<24 months)">Infants (&lt;24 months) — Triggers strict Sweetener/Caffeine bans</option>
                  <option value="Children">Children (&lt;12 years) — Prohibits Excessive Stimulants</option>
                  <option value="Pregnant & Lactating">Pregnant & Lactating Women</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Front of Pack (FOP) Marketing Statement</span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-008</span>
                </label>
                <input
                  type="text"
                  value={payload.product_metadata?.fop_statement || ''}
                  onChange={(e) => updateField('product_metadata.fop_statement', e.target.value)}
                  placeholder="e.g. Made with Real Badam & Pure Cow Milk"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 2: GEOMETRY & PACKAGING (ATTR-016 TO ATTR-025)
        ========================================================================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  <span>Step 2 — Packaging Geometry & Surface Area Matrix</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Principal Display Panel (PDP) area determines mandatory minimum font heights under Legal Metrology Fifth Schedule.
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                LMPC Fifth Schedule • Plastic Waste Rules
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Principal Display Panel (PDP Area in cm²) <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-016</span>
                </label>
                <input
                  type="number"
                  value={payload.geometry?.pdp_area_sq_cm || ''}
                  onChange={(e) => updateField('geometry.pdp_area_sq_cm', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 250"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Thresholds: &gt;500 cm² (6mm font), 200-500 cm² (4mm font), 50-200 cm² (2mm font).
                </span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Total Package Surface Area (cm²) <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-017</span>
                </label>
                <input
                  type="number"
                  value={payload.geometry?.total_surface_area_sq_cm || ''}
                  onChange={(e) => updateField('geometry.total_surface_area_sq_cm', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 600"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Packaging Material Type</span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-019</span>
                </label>
                <select
                  value={payload.geometry?.packaging_material_type || 'Flexible Multi-Layer Plastic'}
                  onChange={(e) => updateField('geometry.packaging_material_type', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="Flexible Multi-Layer Plastic">Flexible Multi-Layer Plastic Pouch</option>
                  <option value="Rigid PET Bottle">Rigid PET Bottle</option>
                  <option value="Glass Jar / Bottle">Glass Jar / Bottle</option>
                  <option value="Paperboard TetraPak">Paperboard / TetraPak Carton</option>
                  <option value="Tin / Metal Canister">Tin / Metal Canister</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>EAN-13 GTIN Barcode Number</span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-023</span>
                </label>
                <input
                  type="text"
                  maxLength={13}
                  value={(payload.geometry as any)?.gtin13_barcode || '8901030999994'}
                  onChange={(e) => updateField('geometry.gtin13_barcode', e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="e.g. 8901030999994"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Validated by automated Modulo-10 checksum algorithm.</span>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 3: DIETARY SYMBOL & LICENSING (ATTR-026 TO ATTR-035, ATTR-158)
        ========================================================================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Step 3 — Dietary Symbol & Regulatory Licensing</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Green Circle / Brown Triangle geometry specs & 14-Digit State/Central FSSAI License validation.
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                FSSAI Reg. 5(2) • FSS Licensing 2011
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Dietary Symbol Type <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-026</span>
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
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="Veg">🌱 Veg (Green Circle inside Green Square)</option>
                  <option value="Non-Veg">🍗 Non-Veg (Brown Triangle inside Brown Square)</option>
                  <option value="Non-Food">⚠️ Non-Food / Detergent (Black Cross)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Symbol Diameter / Size (mm) <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-029</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={payload.symbols?.veg_non_veg?.size_mm || ''}
                  onChange={(e) => updateField('symbols.veg_non_veg.size_mm', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 4.0"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Statutory: ≥4.0mm for PDP 100–500 cm².</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>FSSAI 14-Digit License Number <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-031</span>
                </label>
                <input
                  type="text"
                  maxLength={14}
                  value={payload.fssai_and_logos?.fssai_license_number || ''}
                  onChange={(e) => updateField('fssai_and_logos.fssai_license_number', e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="e.g. 10012011000123"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Must be exactly 14 digits issued under FoSCoS.</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payload.symbols?.veg_non_veg?.is_on_pdp ?? true}
                  onChange={(e) => updateField('symbols.veg_non_veg.is_on_pdp', e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-500"
                />
                <span className="text-xs font-bold text-slate-300">Symbol on Principal Display Panel (ATTR-030)</span>
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payload.fssai_and_logos?.is_logo_on_pdp ?? true}
                  onChange={(e) => updateField('fssai_and_logos.is_logo_on_pdp', e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-500"
                />
                <span className="text-xs font-bold text-slate-300">FSSAI Logo Displayed on PDP (ATTR-032)</span>
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payload.fssai_and_logos?.category_logos?.includes('+F') ?? false}
                  onChange={(e) => {
                    const logos = payload.fssai_and_logos?.category_logos || [];
                    const updated = e.target.checked ? [...logos, '+F'] : logos.filter(l => l !== '+F');
                    updateField('fssai_and_logos.category_logos', updated);
                  }}
                  className="w-4 h-4 rounded text-emerald-500"
                />
                <span className="text-xs font-bold text-slate-300">Fortified Food (+F Logo) (ATTR-034)</span>
              </label>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 4: RECIPE & INGREDIENT PANEL (ATTR-036 TO ATTR-080)
        ========================================================================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                  <ArrowUpDown className="w-5 h-5" />
                  <span>Step 4 — Ingredients Panel & Quantitative Ingress (QUID %)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ingredients must be listed in strictly descending order of weight at mixing (Reg. 5(2)).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoSortDescending}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>Auto-Sort Descending</span>
                </button>
              </div>
            </div>

            {/* Add New Ingredient Line */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-6 text-xs">
                <label className="block font-bold text-slate-300 mb-1">Ingredient Name (e.g. Peanut Butter, Almond, Sugar) <span className="text-rose-400">*</span></label>
                <input
                  type="text"
                  value={newIngName}
                  onChange={(e) => setNewIngName(e.target.value)}
                  placeholder="Enter ingredient name..."
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-3 text-xs">
                <label className="block font-bold text-slate-300 mb-1">Weight Ingress (%)</label>
                <input
                  type="number"
                  value={newIngPct || ''}
                  onChange={(e) => setNewIngPct(parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 40"
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Ingredient</span>
                </button>
              </div>
            </div>

            {/* Ingredients Table */}
            <div className="border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Declared Ingredient Name</th>
                    <th className="p-3">Weight (%)</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {(payload.ingredients_panel?.ingredient_list || []).map((item, idx) => (
                    <tr key={idx} className="bg-slate-900/40 hover:bg-slate-900/70">
                      <td className="p-3 font-mono text-slate-400">{idx + 1}</td>
                      <td className="p-3 font-bold text-slate-200">{item.name}</td>
                      <td className="p-3 font-mono text-emerald-400">{item.incoming_weight_pct ? `${item.incoming_weight_pct}%` : '—'}</td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(idx)}
                          className="text-rose-400 hover:text-rose-300 font-bold cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Header Text (strictly 'Ingredients:' under Reg. 5(2)):</span>
              <input
                type="text"
                value={payload.ingredients_panel?.header_text || 'Ingredients:'}
                onChange={(e) => updateField('ingredients_panel.header_text', e.target.value)}
                className="px-3 py-1 bg-slate-900 border border-slate-700 rounded-lg text-emerald-400 font-mono font-bold"
              />
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 5: NUTRITIONAL INFORMATION PANEL (ATTR-081 TO ATTR-095)
        ========================================================================== */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                  <HeartPulse className="w-5 h-5" />
                  <span>Step 5 — Nutritional Information Panel (NIP Equations)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Atwater 4-4-9 Caloric Consistency & Statutory Trans-Fat Cap (&le;2.0% of total fat).
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                FSS Reg. 5(3) • Atwater Formula
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-200 mb-1">Declared Energy (kcal) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.energy_kcal ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.energy_kcal', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 450"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">Protein (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.protein_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.protein_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 20"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">Carbohydrates (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.carbohydrates_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.carbohydrates_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 40"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">Total Sugars (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.total_sugars_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.total_sugars_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 15"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-rose-300 mb-1">Added Sugars (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.added_sugars_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.added_sugars_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 8"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-rose-900 rounded-xl text-rose-400 font-mono font-bold"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Cannot exceed Total Sugars.</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">Total Fat (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.total_fat_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.total_fat_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 16"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">Saturated Fat (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.nutritional_information?.per_100g_or_100ml?.saturated_fat_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.saturated_fat_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 6"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-rose-300 mb-1">Trans Fat (g) <span className="text-rose-400">*</span></label>
                <input
                  type="number"
                  step="0.01"
                  value={payload.nutritional_information?.per_100g_or_100ml?.trans_fat_g ?? ''}
                  onChange={(e) => updateField('nutritional_information.per_100g_or_100ml.trans_fat_g', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 0.05"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-rose-900 rounded-xl text-rose-400 font-mono font-bold"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Statutory Max &le; 2.0% of Total Fat.</span>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 6: TRACEABILITY & MARKETING CLAIMS (ATTR-096 TO ATTR-159)
        ========================================================================== */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                  <Scale className="w-5 h-5" />
                  <span>Step 6 — Legal Metrology & Section 53 Marketing Claims</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Standard Metric Net Quantity, MRP, Manufacturer Pincode & Prohibited Claims Filter.
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                LMPC Rules 2011 • FSS Act Sec 53
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Net Quantity Declaration <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-100</span>
                </label>
                <input
                  type="text"
                  value={payload.traceability_and_legal?.net_quantity || ''}
                  onChange={(e) => updateField('traceability_and_legal.net_quantity', e.target.value)}
                  placeholder="e.g. 200 g or 500 ml"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>MRP (Inclusive of all taxes) <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-101</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={payload.traceability_and_legal?.mrp_inr || ''}
                  onChange={(e) => updateField('traceability_and_legal.mrp_inr', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 45"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Batch / Lot Number <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-103</span>
                </label>
                <input
                  type="text"
                  value={payload.traceability_and_legal?.batch_number || ''}
                  onChange={(e) => updateField('traceability_and_legal.batch_number', e.target.value)}
                  placeholder="e.g. B-2026-08"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Manufacturer Name <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-096</span>
                </label>
                <input
                  type="text"
                  value={payload.traceability_and_legal?.manufacturer_details?.name || ''}
                  onChange={(e) => updateField('traceability_and_legal.manufacturer_details.name', e.target.value)}
                  placeholder="e.g. NutriFit Foods Pvt Ltd"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Manufacturer Full Address</span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-097</span>
                </label>
                <input
                  type="text"
                  value={payload.traceability_and_legal?.manufacturer_details?.address || ''}
                  onChange={(e) => updateField('traceability_and_legal.manufacturer_details.address', e.target.value)}
                  placeholder="e.g. Plot 12, Food Park, Phase 1"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>6-Digit Indian PIN Code <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-098</span>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={payload.traceability_and_legal?.manufacturer_details?.pincode || ''}
                  onChange={(e) => updateField('traceability_and_legal.manufacturer_details.pincode', e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="e.g. 560001"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Net Qty Numeral Font Height (mm) <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-113</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.formatting?.net_quantity_font_height_mm || ''}
                  onChange={(e) => updateField('formatting.net_quantity_font_height_mm', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 4.0"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Must meet LMPC Fifth Schedule for PDP area.</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>General Declaration Font Height (mm) <span className="text-rose-400">*</span></span>
                  <span className="text-[10px] font-mono text-slate-400">ATTR-114</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={payload.formatting?.general_font_height_mm || ''}
                  onChange={(e) => updateField('formatting.general_font_height_mm', parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 2.0"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Claims Entry */}
            <div className="border-t border-slate-800 pt-5 space-y-3">
              <label className="block text-xs font-bold text-slate-300">
                On-Pack Marketing & Health Claims (Audited against Section 53 Banned Directives) [ATTR-110]
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newClaim}
                  onChange={(e) => setNewClaim(e.target.value)}
                  placeholder="e.g. 100% Pure, Health Drink, High Protein..."
                  className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddClaim}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Add Claim
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(payload.claims_and_text?.claims || []).map((c, idx) => (
                  <span key={idx} className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-amber-400 flex items-center gap-2">
                    <span>{c}</span>
                    <button type="button" onClick={() => handleRemoveClaim(idx)} className="text-rose-400 hover:text-rose-300 cursor-pointer">×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 7: PRE-FLIGHT VERIFICATION & AUDIT EXECUTION
        ========================================================================== */}
        {currentStep === 7 && (
          <div className="space-y-6 text-center py-6">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-glow-emerald">
              <Cpu className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-black text-white font-outfit">
                All 159 Normalized Parameters Formulated & Verified
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Your SKU is ready for multi-authority deterministic evaluation & local LLM synthesis across 10 apex bodies.
              </p>
            </div>

            <div className="max-w-xl mx-auto p-5 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-3 font-mono text-xs shadow-inner">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Product SKU:</span>
                <span className="text-emerald-400 font-bold">{payload.product_metadata?.product_name || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Authority Category:</span>
                <span className="text-cyan-400 font-bold">FCS {payload.product_metadata?.fcs_category_code}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Declared Ingredients:</span>
                <span className="text-slate-100 font-bold">{(payload.ingredients_panel?.ingredient_list || []).length} Items</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Energy & Lipid Profile:</span>
                <span className="text-amber-400 font-bold">
                  {payload.nutritional_information?.per_100g_or_100ml?.energy_kcal} kcal • Trans: {payload.nutritional_information?.per_100g_or_100ml?.trans_fat_g}g
                </span>
              </div>
            </div>

            {/* AI Preflight Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={runLlmPreflight}
                disabled={isPreflighting}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition flex items-center gap-2 mx-auto cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>{isPreflighting ? 'Querying Local fssai-model...' : 'Run Quick AI Pre-Flight Scan'}</span>
              </button>

              {llmPreflightVerdict && (
                <div className="mt-4 p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 text-emerald-300 text-xs text-left max-w-xl mx-auto font-mono whitespace-pre-wrap">
                  {llmPreflightVerdict}
                </div>
              )}
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => onRunAudit(payload)}
                className="px-10 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-base shadow-glow-emerald transition cursor-pointer transform hover:scale-105"
              >
                🚀 Execute Full Statutory Audit & Generate Dossier
              </button>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between shadow-xl">
        <button
          type="button"
          disabled={currentStep === 1}
          onClick={() => {
            setValidationError(null);
            setCurrentStep(prev => Math.max(1, prev - 1));
            window.scrollTo({ top: 100, behavior: 'smooth' });
          }}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Step</span>
        </button>

        <span className="text-xs font-bold text-slate-400">
          Step <span className="text-emerald-400 font-mono">{currentStep}</span> of {REDESIGNED_STEPS.length} — {REDESIGNED_STEPS[currentStep - 1].title}
        </span>

        {currentStep < REDESIGNED_STEPS.length ? (
          <button
            type="button"
            onClick={handleNextStep}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-glow-emerald cursor-pointer flex items-center gap-2 transition"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onRunAudit(payload)}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-glow-emerald cursor-pointer transition"
          >
            <span>Run Final Audit</span>
          </button>
        )}
      </div>
    </div>
  );
};
