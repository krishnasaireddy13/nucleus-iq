import React, { useState } from 'react';
import {
  HelpCircle,
  Download,
  BookOpen,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Sparkles,
  Layers,
  Code,
  Tag,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  Search,
  ExternalLink,
} from 'lucide-react';
import jsPDF from 'jspdf';
import { COMPLIANCE_MODULES_30, MASTER_114_ATTRIBUTES } from '../../types/fssaiTaxonomy';
import { LogoSymbol, LogoButtonSpinner } from '../LogoSymbol';

export interface HelpArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  details: string;
  examples: { field: string; exampleValue: string; explanation: string }[];
}

export const HELP_ARTICLES_18_FIELDS: HelpArticle[] = [
  {
    id: 'group-1-ids',
    category: 'Group 1: Identifiers & Taxonomy',
    title: 'Fields 1..5, 12, 18 — Rule Identifiers, Module Taxonomy & Severity',
    summary: 'Internal tracking keys, statutory compliance IDs, 30 compliance module taxonomy, 114 attributes mapping, risk severity, and active evaluation flags.',
    details: `These 7 fields define how a statutory rule is indexed, categorized, scored, and activated inside the dynamic rule engine.`,
    examples: [
      {
        field: '1. provisional_rule_id',
        exampleValue: '"TMP-00008" or "TMP-CUSTOM-892104"',
        explanation: 'Temporary tracking ID assigned during regulatory drafting before legal gazette publication.',
      },
      {
        field: '2. original_rule_id',
        exampleValue: '"PI-008" or "ING-005" or "CUSTOM-RULE-892104"',
        explanation: 'Primary statutory compliance code referenced in compliance audit reports & penalty breakdowns.',
      },
      {
        field: '3. module_id',
        exampleValue: '"LM-M01" (Product Identity) or "LM-M06" (QUID) or "LM-M14" (Trans-Fat)',
        explanation: 'Maps the rule to one of the 30 Compliance Modules (LM-M01 to LM-M30).',
      },
      {
        field: '4. checklist',
        exampleValue: '"Quantitative Ingredient Declaration Checklist"',
        explanation: 'Human-readable module category title displayed in PDF/Excel audit reports.',
      },
      {
        field: '5. attribute_id',
        exampleValue: '"ATTR-003" (Product Name) or "ATTR-031" (License No) or "ATTR-059" (QUID %)',
        explanation: 'Connects the rule to one of the 114 Master Attributes (ATTR-001 to ATTR-114).',
      },
      {
        field: '12. severity',
        exampleValue: '"CRITICAL" (30 Pts) | "MAJOR" (10 Pts) | "MINOR" (5 Pts)',
        explanation: 'Statutory violation risk rating used in calculateHealthScore() to compute total audit score (0-100).',
      },
      {
        field: '18. is_active',
        exampleValue: 'true | false',
        explanation: 'Boolean toggle. When set to false, the rule is safely skipped during audit runs without deleting it.',
      },
    ],
  },
  {
    id: 'group-2-legal',
    category: 'Group 2: Statutory Legal Requirements',
    title: 'Fields 6..11 — Legal Citations, Statutory Text & Remediation',
    summary: 'Official FSSAI gazette regulation clauses, mandatory legal requirement text, regulatory rationale, human inspector guidelines, legal consequences under FSS Act 2006, and FBO corrective actions.',
    details: `These 6 fields provide the statutory legal foundation and human-readable remediation steps output in executive compliance reports.`,
    examples: [
      {
        field: '6. regulation_reference',
        exampleValue: '"FSS (Labelling and Display) Regulations, 2020 – Regulation 5(1)"',
        explanation: 'Exact official legal gazette citation supporting the statutory rule.',
      },
      {
        field: '7. what_should_be_there',
        exampleValue: '"The specific name of the food shall be declared on the Front of Pack (PDP)."',
        explanation: 'The mandatory legal requirement text printed as the benchmark standard.',
      },
      {
        field: '8. why',
        exampleValue: '"Prevents consumer deception regarding true nature and identity of food item."',
        explanation: 'Regulatory & public health rationale for consumer protection.',
      },
      {
        field: '9. validation_check',
        exampleValue: '"Inspect product_metadata.product_name in label payload for non-empty string."',
        explanation: 'Step-by-step instruction for QA managers & legal inspectors.',
      },
      {
        field: '10. non_compliance_consequence',
        exampleValue: '"Misbranded food penalty up to ₹3 Lakhs under FSS Act 2006 Section 52."',
        explanation: 'Legal risk and statutory fine specified under FSS Act 2006.',
      },
      {
        field: '11. corrective_action',
        exampleValue: '"Update packaging artwork file to state specific product name on PDP."',
        explanation: 'Actionable remediation step for the food business operator (FBO).',
      },
    ],
  },
  {
    id: 'group-3-engine',
    category: 'Group 3: Automated Engine Execution',
    title: 'Fields 13..17 — FCS Filters, JSON Path, 13 Operators & JSON Parameters',
    summary: 'Food Categorization System (FCS) inclusions/exclusions, dot-notation JSON path, 13 automated execution operators, and JSON configuration parameters.',
    details: `These 5 fields control the automated code execution inside dynamicRuleEvaluator.ts.`,
    examples: [
      {
        field: '13. applicable_fcs_codes',
        exampleValue: '["ALL"] or ["01.0", "01.1.2"] (Dairy)',
        explanation: 'FCS category prefixes where the rule MUST be evaluated. "ALL" means universal application.',
      },
      {
        field: '14. excluded_fcs_codes',
        exampleValue: '["13.1"] (Infant Foods) or ["14.2"] (Alcoholic Beverages)',
        explanation: 'FCS categories exempted from this rule (e.g. Infant foods exempted from general sweetener rules).',
      },
      {
        field: '15. target_field',
        exampleValue: '"product_metadata.product_name" or "ingredients_panel.ingredient_list"',
        explanation: 'Dot-notation JSON path used by getValueByJsonPath() to fetch label data.',
      },
      {
        field: '16. evaluation_type',
        exampleValue: '"PRESENCE" | "RANGE" | "REGEX" | "QUID_CHECK" | "INS_LOOKUP" | "ALLERGEN_CHECK"',
        explanation: 'Automated evaluation operator (1 of 13 operators in dynamicRuleEvaluator.ts).',
      },
      {
        field: '17. rule_parameters',
        exampleValue: '{"check_empty": true} or {"min_val": 1.5, "max_val": 5.0} or {"pattern": "^[0-9]{14}$"}',
        explanation: 'JSON parameter object passed directly to the evaluation operator.',
      },
    ],
  },
];

export const REAL_WORLD_RULE_EXAMPLES = [
  {
    productCategory: 'Fortified Milk Powder (Dairy - FCS 01.5)',
    ruleId: 'PI-008',
    module: 'LM-M04 (FSSAI License & Logo)',
    targetField: 'fssai_and_logos.fssai_license_number',
    operator: 'FSSAI_LICENSE_CHECK',
    statutoryText: '14-digit FSSAI License Number must be displayed with valid state/central prefix.',
    paramsJson: '{\n  "verify_checksum": true,\n  "require_pdp": true\n}',
    severity: 'CRITICAL',
  },
  {
    productCategory: 'Fruit Flavoured Drink (Beverages - FCS 14.1)',
    ruleId: 'ING-012',
    module: 'LM-M06 (QUID Declaration)',
    targetField: 'ingredients_panel.ingredient_list',
    operator: 'QUID_CHECK',
    statutoryText: 'Quantitative Ingredient Declaration (QUID %) required for Mango Pulp (15%).',
    paramsJson: '{\n  "characterising_ingredient": "Mango Pulp",\n  "min_quid_pct": 10.0\n}',
    severity: 'MAJOR',
  },
  {
    productCategory: 'Chocolate Energy Bar (Confectionery - FCS 05.0)',
    ruleId: 'ALL-003',
    module: 'LM-M07 (Allergen Declaration)',
    targetField: 'allergens.contains',
    operator: 'ALLERGEN_CHECK',
    statutoryText: 'Major allergens (Soy Lecithin, Almonds) must be bolded and declared in CONTAINS box.',
    paramsJson: '{\n  "bold_required": true,\n  "match_recipe": true\n}',
    severity: 'CRITICAL',
  },
  {
    productCategory: 'Special Infant Formula (Nutritional - FCS 13.1)',
    ruleId: 'WAR-019',
    module: 'LM-M24 (Artificial Sweeteners)',
    targetField: 'conditional_warnings.contains_artificial_sweeteners',
    operator: 'PRESENCE',
    statutoryText: 'Artificial sweeteners are strictly PROHIBITED in infant foods (FCS 13.1 Excluded).',
    paramsJson: '{\n  "check_false": true\n}',
    severity: 'CRITICAL',
  },
];

export const HelpSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>('group-1-ids');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const filteredArticles = HELP_ARTICLES_18_FIELDS.filter(
    (art) =>
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper: draw Nucleus IQ logo header on a PDF page (HelpSection)
  const drawPdfPageHeader = (doc: any) => {
    doc.setFillColor(5, 8, 20);
    doc.rect(0, 0, 210, 18, 'F');
    doc.setFillColor(16, 185, 129);
    doc.rect(0, 18, 210, 0.7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(52, 211, 153);
    doc.text('\u2B22 Nucleus', 10, 12);
    doc.setTextColor(56, 189, 248);
    doc.text(' IQ', 53, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.5);
    doc.setTextColor(100, 116, 139);
    doc.text('FOOD REGULATORY & LABEL COMPLIANCE  |  FSSAI 18-FIELD RULE SCHEMA GUIDE', 10, 16.5);
    doc.setFontSize(6);
    doc.text(`${new Date().toLocaleDateString('en-IN')}`, 200, 12, { align: 'right' });
  };

  // Download PDF Help Manual Generator
  const handleDownloadPdfHelp = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const PAGE_H = 297;
      const LOGO_H = 20;
      const FOOTER_Y = PAGE_H - 6;

      const addFooter = (doc: any, pageNum: number) => {
        doc.setFontSize(6);
        doc.setTextColor(60, 70, 90);
        doc.text(`Page ${pageNum}  |  Nucleus IQ — FSSAI Regulatory Intelligence Platform`, 105, FOOTER_Y, { align: 'center' });
      };

      // Page 1 header
      drawPdfPageHeader(doc);
      let yPos = LOGO_H + 8;
      let pageNum = 1;

      // Title section
      doc.setTextColor(52, 211, 153);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('FSSAI 18-Field RuleRecord Schema Guide', 12, yPos);
      yPos += 6;
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Master architecture guide for the FSSAIRuleRecord schema — for food regulatory compliance professionals.', 12, yPos);
      yPos += 10;

      // Group 1
      HELP_ARTICLES_18_FIELDS.forEach((group, idx) => {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFillColor(30, 41, 59); // slate-800
        doc.rect(10, yPos, 190, 8, 'F');

        doc.setTextColor(56, 189, 248); // sky-400
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(`${group.category} — ${group.title}`, 14, yPos + 6);
        yPos += 12;

        doc.setTextColor(51, 65, 85);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');

        group.examples.forEach((ex) => {
          if (yPos > 265) {
            addFooter(doc, pageNum);
            doc.addPage();
            pageNum++;
            drawPdfPageHeader(doc);
            yPos = LOGO_H + 8;
          }

          doc.setFont('helvetica', 'bold');
          doc.setTextColor(15, 23, 42);
          doc.text(`• ${ex.field}`, 14, yPos);
          yPos += 4;

          doc.setFont('helvetica', 'bold');
          doc.setTextColor(5, 150, 105);
          doc.text(`  Value: ${ex.exampleValue}`, 18, yPos);
          yPos += 4;

          doc.setFont('helvetica', 'normal');
          doc.setTextColor(71, 85, 105);
          const splitLines = doc.splitTextToSize(`  Explanation: ${ex.explanation}`, 175);
          doc.text(splitLines, 18, yPos);
          yPos += splitLines.length * 4.5 + 3;
        });

        yPos += 4;
      });

      // Real World Examples Section in PDF
      if (yPos > 220) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFillColor(15, 23, 42);
      doc.rect(10, yPos, 190, 8, 'F');
      doc.setTextColor(250, 204, 21); // yellow-400
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Real-World FSSAI Statutory Rule Examples by Category', 14, yPos + 6);
      yPos += 14;

      REAL_WORLD_RULE_EXAMPLES.forEach((rw) => {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(9.5);
        doc.text(`[${rw.ruleId}] ${rw.productCategory}`, 14, yPos);
        yPos += 5;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(8.5);
        doc.text(`Module: ${rw.module} | Operator: ${rw.operator} | Severity: ${rw.severity}`, 18, yPos);
        yPos += 4;
        doc.text(`Target Field: ${rw.targetField}`, 18, yPos);
        yPos += 4;
        const textLines = doc.splitTextToSize(`Statutory Standard: ${rw.statutoryText}`, 170);
        doc.text(textLines, 18, yPos);
        yPos += textLines.length * 4 + 4;
      });

      addFooter(doc, pageNum);
      doc.save(`FSSAI_Nucleus_IQ_18_Fields_Regulatory_Manual.pdf`);
    } catch (err: any) {
      alert(`PDF Generation Error: ${err.message}`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6 text-xs animate-fade-in pb-12">
      {/* Header Banner Card */}
      <div className="p-4 sm:p-6 rounded-3xl glass-card border border-slate-800 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex-shrink-0">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                Extensible Knowledge Base
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                30 Modules &amp; 114 Attributes
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-1 flex items-center gap-2">
              Regulatory Learning Center &amp; Help Manual
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">
              Comprehensive reference guide for all 18 FSSAIRuleRecord fields with downloadable PDF documentation.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleDownloadPdfHelp}
            disabled={isGeneratingPdf}
            className="relative overflow-hidden flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all cursor-pointer disabled:opacity-50 shadow-glow-emerald min-h-[44px]"
            style={{ background: 'linear-gradient(135deg, #059669, #10B981)' }}
          >
            <div className="animate-shimmer absolute inset-0 pointer-events-none" />
            {isGeneratingPdf ? <LogoButtonSpinner size="xs" /> : <Download className="w-4 h-4" />}
            <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download PDF Help Guide'}</span>
          </button>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="p-4 rounded-2xl glass-card border border-slate-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search help guide by field name, legal citation, operator, or category..."
          className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* Main 18-Field Articles Accordion List */}
      <div className="space-y-4">
        <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider px-1">
          Master 18 FSSAIRuleRecord Schema Fields Reference
        </h3>

        {filteredArticles.map((article) => {
          const isExpanded = expandedArticleId === article.id;
          return (
            <div
              key={article.id}
              className="p-6 rounded-3xl glass-card border border-slate-800/90 shadow-xl space-y-4 transition-all"
            >
              <div
                onClick={() => setExpandedArticleId(isExpanded ? null : article.id)}
                className="flex items-center justify-between cursor-pointer group"
              >
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-400 block tracking-wider">
                    {article.category}
                  </span>
                  <h3 className="text-base font-black text-slate-100 group-hover:text-indigo-300 transition-colors mt-0.5">
                    {article.title}
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">{article.summary}</p>
                </div>
                <button className="p-2 rounded-xl bg-slate-900 text-slate-400 group-hover:text-white border border-slate-800">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              </div>

              {isExpanded && (
                <div className="pt-4 border-t border-slate-800/80 space-y-4 animate-fade-in">
                  <p className="text-slate-300 leading-relaxed text-xs">{article.details}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {article.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-amber-400 font-mono text-xs">{ex.field}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">Example Value:</span>
                          <code className="text-emerald-300 font-mono text-[11px] font-bold block break-all bg-slate-900 px-2 py-1 rounded-lg border border-slate-800 mt-0.5">
                            {ex.exampleValue}
                          </code>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">Explanation & Functionality:</span>
                          <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">{ex.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Real-World Category Examples Section */}
      <div className="p-6 rounded-3xl glass-card border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider">
            Real-World FSSAI Statutory Rule Examples Across Product Categories
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REAL_WORLD_RULE_EXAMPLES.map((rw, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3 font-sans"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono">
                  {rw.ruleId}
                </span>
                <span className="text-[10px] font-black uppercase text-indigo-300">
                  {rw.module}
                </span>
              </div>

              <div>
                <h4 className="font-black text-slate-100 text-sm">{rw.productCategory}</h4>
                <p className="text-slate-400 text-xs mt-1">{rw.statutoryText}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 font-mono text-[11px] space-y-1">
                <div className="text-cyan-300 font-bold">Operator: {rw.operator}</div>
                <div className="text-slate-400 text-[10px]">Target Path: {rw.targetField}</div>
                <div className="text-emerald-400 text-[10px] break-all whitespace-pre">
                  Params: {rw.paramsJson}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
