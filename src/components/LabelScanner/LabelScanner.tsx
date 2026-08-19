import { LogoSymbol, NucleusLoader, NucleusButtonSpinner } from '../LogoSymbol';
import React, { useState } from 'react';
import { Product, ComplianceReport, RegulatoryRule, ComplianceIssue, IngredientItem, NetQuantityUnit } from '../../types/fssai';
import { extractProductFromLabelImage, ExtractedLabelResult } from '../../lib/labelExtractor';
import { validateProduct, calculateFormulationSum, validateProductReadiness } from '../../lib/rulesEngine';
import { generateLabelPDF } from '../../lib/pdfGenerator';
import { getAIExplanation, getStoredGeminiApiKey } from '../../lib/aiExplainer';
import {
  Upload,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Image as ImageIcon,
  ScanLine,
  Zap,
  Eye,
  FileCheck,
  Download,
  BookOpen,
  Award,
  Edit3,
  Plus,
  Trash2,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Code,
  X,
} from 'lucide-react';

interface LabelScannerProps {
  customRules?: RegulatoryRule[];
  onScanComplete: (scannedProduct: Product, report: ComplianceReport) => void;
  onEditProduct: (product: Product) => void;
  onOpenApiKeyModal?: () => void;
}

export const LabelScanner: React.FC<LabelScannerProps> = ({ customRules, onScanComplete, onEditProduct, onOpenApiKeyModal }) => {
  const hasApiKey = Boolean(getStoredGeminiApiKey());

  // Workflow Step: 'upload' | 'review' | 'report'
  const [scannerStep, setScannerStep] = useState<'upload' | 'review' | 'report'>('upload');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Artwork Zoom state
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [extractedRawText, setExtractedRawText] = useState<string>('');
  const [fieldConfidence, setFieldConfidence] = useState<Record<string, 'High' | 'Medium' | 'Needs Review'>>({});
  const [showRawOCRModal, setShowRawOCRModal] = useState<boolean>(false);

  // Extracted Product State for Review
  const [extractedProduct, setExtractedProduct] = useState<Product | null>(null);
  const [confidenceScore, setConfidenceScore] = useState<number>(95);

  // Audit Report State
  const [reportResult, setReportResult] = useState<ComplianceReport | null>(null);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  // AI Drawer state
  const [selectedIssueForAI, setSelectedIssueForAI] = useState<ComplianceIssue | null>(null);
  const [aiExplanation, setAiExplanation] = useState<{ plainEnglishExplanation: string; actionableCorrection: string } | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setImagePreviewUrl(url);
      setExtractedProduct(null);
      setReportResult(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setImagePreviewUrl(url);
      setExtractedProduct(null);
      setReportResult(null);
    }
  };

  // Step 1 -> Step 2: Run AI Extraction to Auto-Fill Review Form
  const handleRunAIAutoFill = async (fileToScan?: File) => {
    const targetFile = fileToScan || selectedFile;
    if (!targetFile) return;

    setIsScanning(true);
    try {
      const result = await extractProductFromLabelImage(targetFile);
      setExtractedProduct(result.product);
      setConfidenceScore(result.confidenceScore);
      setExtractedRawText(result.extractedRawText || '');
      setFieldConfidence(result.fieldConfidence || {});
      setZoomLevel(1.0);
      setScannerStep('review');
    } catch (err) {
      console.error('AI Auto-Fill extraction failed:', err);
      alert('Label soft copy scan failed. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  // Step 2 -> Step 3: Run FSSAI Compliance Audit on Verified Data
  const handleProceedToAudit = () => {
    if (!extractedProduct) return;
    const report = validateProduct(extractedProduct, customRules);
    setReportResult(report);
    setScannerStep('report');
    onScanComplete(extractedProduct, report);
  };

  // Preset Soft Copy Image Samples for quick testing
  const handleLoadSampleSoftCopy = async (sampleType: 'biscuit' | 'juice' | 'protein' | 'almonds') => {
    const dummyFileName =
      sampleType === 'almonds'
        ? 'nutri_boost_roasted_almonds_label.png'
        : sampleType === 'juice'
        ? 'mango_juice_label_softcopy.png'
        : sampleType === 'protein'
        ? 'whey_protein_label_scan.jpg'
        : 'biscuit_packaging_softcopy.png';

    const sampleUrl =
      sampleType === 'almonds'
        ? '/samples/almond_sample.png'
        : sampleType === 'juice'
        ? '/samples/juice_sample.png'
        : sampleType === 'protein'
        ? '/samples/protein_sample.png'
        : '/samples/biscuit_sample.png';

    setImagePreviewUrl(sampleUrl);

    try {
      const response = await fetch(sampleUrl);
      const blob = await response.blob();
      const sampleFile = new File([blob], dummyFileName, { type: blob.type || 'image/png' });
      setSelectedFile(sampleFile);
      await handleRunAIAutoFill(sampleFile);
    } catch (err) {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 600, 400);
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(`LABEL SOFT COPY: ${sampleType.toUpperCase()}`, 30, 180);
      }
      canvas.toBlob(async (b) => {
        const file = new File([b || 'sample'], dummyFileName, { type: 'image/png' });
        setSelectedFile(file);
        await handleRunAIAutoFill(file);
      }, 'image/png');
    }
  };

  // Field Updater Helpers for Review Step
  const updateProductField = <K extends keyof Product>(key: K, value: Product[K]) => {
    if (!extractedProduct) return;
    setExtractedProduct({ ...extractedProduct, [key]: value, updatedAt: new Date().toISOString() });
  };

  const updateNutritionField = (key: keyof Product['nutrition'], value: number) => {
    if (!extractedProduct) return;
    setExtractedProduct({
      ...extractedProduct,
      nutrition: { ...extractedProduct.nutrition, [key]: value },
      updatedAt: new Date().toISOString(),
    });
  };

  const updateIngredientField = (index: number, field: keyof IngredientItem, value: any) => {
    if (!extractedProduct) return;
    const list = [...extractedProduct.ingredients];
    list[index] = { ...list[index], [field]: value };
    setExtractedProduct({ ...extractedProduct, ingredients: list, updatedAt: new Date().toISOString() });
  };

  const addIngredientField = () => {
    if (!extractedProduct) return;
    const newIng: IngredientItem = {
      id: `ing_${Date.now()}`,
      name: '',
      percentage: 0,
      isAllergen: false,
    };
    setExtractedProduct({ ...extractedProduct, ingredients: [...extractedProduct.ingredients, newIng] });
  };

  const removeIngredientField = (index: number) => {
    if (!extractedProduct) return;
    const list = extractedProduct.ingredients.filter((_, i) => i !== index);
    setExtractedProduct({ ...extractedProduct, ingredients: list });
  };

  const handleAskAI = async (issue: ComplianceIssue) => {
    setSelectedIssueForAI(issue);
    setLoadingAI(true);
    setAiExplanation(null);
    try {
      const res = await getAIExplanation(issue);
      setAiExplanation(res);
    } catch (err) {
      console.error('Failed to get AI explanation', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleExportPDF = async () => {
    setDownloadingPDF(true);
    try {
      await generateLabelPDF('scan-report-pdf-area', {
        filename: `FSSAI_Final_Audit_Report_${Date.now()}.pdf`,
      });
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setDownloadingPDF(false);
    }
  };

  const formulationSum = extractedProduct ? calculateFormulationSum(extractedProduct.ingredients) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Workflow Step Breadcrumbs Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <ScanLine className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold text-white font-outfit">Label Soft Copy Auto-Fill & Audit Pipeline</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Upload soft copy artwork -&gt; AI Vision auto-fills all details -&gt; Inspect & verify data -&gt; Execute FSSAI Audit Report.
            </p>
          </div>

          {/* Right Action Bar with AI Key Button & Stepper */}
          <div className="flex items-center gap-3 flex-wrap">
            {onOpenApiKeyModal && (
              <button
                onClick={onOpenApiKeyModal}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
                  hasApiKey
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20 hover:shadow-glow-emerald'
                    : 'relative bg-gradient-to-r from-violet-600 via-purple-500 to-emerald-500 text-white border-transparent shadow-glow-violet animate-pulse-glow-violet overflow-hidden'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{hasApiKey ? 'AI Vision Ready' : 'Set AI Key'}</span>
              </button>
            )}

            {/* Workflow Stepper */}
            <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 text-xs font-bold">
              <div
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition-all ${
                  scannerStep === 'upload' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400'
                }`}
              >
                <span>1. Upload</span>
              </div>
              <span className="text-slate-600">&gt;</span>
              <div
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition-all ${
                  scannerStep === 'review' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400'
                }`}
              >
                <span>2. Verify Fields</span>
              </div>
              <span className="text-slate-600">&gt;</span>
              <div
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition-all ${
                  scannerStep === 'report' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-slate-400'
                }`}
              >
                <span>3. Audit Report</span>
              </div>
            </div>
          </div>
        </div>

        {/* 1-Click Sample Soft Copy Selection */}
        {scannerStep === 'upload' && (
          <div className="border-t border-slate-800 pt-4">
            <span className="text-xs text-slate-400 block mb-2 font-semibold">Instant Test Scans with Sample Soft Copies:</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleLoadSampleSoftCopy('almonds')}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium transition-all"
              >
                <FileCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Nutri-Boost Roasted Almonds Pouch</span>
              </button>

              <button
                onClick={() => handleLoadSampleSoftCopy('biscuit')}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium transition-all"
              >
                <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Biscuit Packaging Soft Copy</span>
              </button>

              <button
                onClick={() => handleLoadSampleSoftCopy('juice')}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium transition-all"
              >
                <FileCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Juice Drink Soft Copy (Contains Violations)</span>
              </button>

              <button
                onClick={() => handleLoadSampleSoftCopy('protein')}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium transition-all"
              >
                <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Whey Protein Jar Soft Copy</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STEP 1: UPLOAD SOFT COPY ARTWORK */}
      {scannerStep === 'upload' && (
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h3 className="text-lg font-bold text-white font-outfit">Upload Product Label Soft Copy</h3>
            <p className="text-xs text-slate-400">
              Drag & Drop your soft copy label image (PNG, JPG, WEBP) or PDF packaging artwork below.
            </p>

            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 bg-slate-950/80 p-10 rounded-3xl text-center space-y-4 transition-all cursor-pointer relative"
            >
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-glow-emerald">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-200">Drag & Drop soft copy artwork here, or browse files</p>
                <p className="text-xs text-slate-500 mt-1">Supports high-res PNG, JPG, WEBP, or PDF artwork</p>
              </div>
            </div>

            {imagePreviewUrl && (
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 truncate max-w-[250px]">
                    {selectedFile?.name || 'Selected Label Soft Copy'}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">Ready for Auto-Fill</span>
                </div>

                <div className="w-full h-56 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <img src={imagePreviewUrl} alt="Soft Copy Preview" className="max-h-full max-w-full object-contain" />
                </div>

                <button
                  onClick={() => handleRunAIAutoFill()}
                  disabled={isScanning}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-glow-emerald transition-all flex items-center justify-center space-x-2"
                >
                  {isScanning ? (
                    <>
                      <NucleusButtonSpinner />
                      <span>Gemini Vision Extracting Formulation & Details...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 text-amber-300" />
                      <span>Auto-Fill All Details with AI Vision</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: INTERACTIVE REVIEW & VERIFICATION SCREEN */}
      {scannerStep === 'review' && extractedProduct && (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-white font-outfit">Step 2: Inspect & Verify Auto-Filled Details</h3>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold">
                  OCR Confidence: {confidenceScore}%
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Review all extracted parameters side-by-side with your label artwork to ensure 100% accuracy before running the FSSAI audit.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setScannerStep('upload')}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Change Image
              </button>

              <button
                onClick={handleProceedToAudit}
                className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-glow-emerald transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Proceed to Run FSSAI Audit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Side: HD Label Artwork Inspector with Zoom Controls */}
            <div className="lg:col-span-5 glass-panel p-5 rounded-3xl border border-slate-800 space-y-4 h-fit sticky top-20">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">HD Soft Copy Artwork</h4>
                <div className="flex items-center space-x-1 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(1.0, z - 0.25))}
                    disabled={zoomLevel <= 1.0}
                    className="p-1 hover:text-white text-slate-400 disabled:opacity-30 transition-colors"
                    title="Zoom Out (-)"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold px-1">{zoomLevel.toFixed(2)}x</span>
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(3.0, z + 0.25))}
                    disabled={zoomLevel >= 3.0}
                    className="p-1 hover:text-white text-slate-400 disabled:opacity-30 transition-colors"
                    title="Zoom In (+)"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {zoomLevel > 1.0 && (
                    <button
                      onClick={() => setZoomLevel(1.0)}
                      className="p-1 hover:text-emerald-400 text-slate-400 ml-1 transition-colors"
                      title="Reset Zoom (1.0x)"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {imagePreviewUrl ? (
                <div className="w-full h-84 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center p-2 relative">
                  <div
                    className="w-full h-full flex items-center justify-center transition-transform duration-200"
                    style={{ transform: `scale(${zoomLevel})` }}
                  >
                    <img src={imagePreviewUrl} alt="Label Soft Copy" className="max-h-full max-w-full object-contain" />
                  </div>
                </div>
              ) : (
                <div className="w-full h-64 rounded-2xl bg-slate-950 flex items-center justify-center text-xs text-slate-500">
                  Artwork Thumbnail
                </div>
              )}

              {/* Extraction Confidence & Raw OCR Button */}
              <div className="space-y-2.5 pt-1">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">License 14-Digit Check:</span>
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      extractedProduct.fssaiLicenseNo.length === 14
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {extractedProduct.fssaiLicenseNo.length === 14 ? '✓ 14 Digits Valid' : '⚠️ Verify 14 Digits'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRawOCRModal(true)}
                  className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-300 flex items-center justify-center space-x-2 transition-colors"
                >
                  <Code className="w-4 h-4 text-amber-400" />
                  <span>Inspect Raw AI Vision OCR Output</span>
                </button>
              </div>
            </div>

            {/* Right Side: Editable Review Form Fields */}
            <div className="lg:col-span-7 space-y-6">
              {/* Basic Product Info */}
              <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>1. Basic Product Identifiers</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Product Name</label>
                    <input
                      type="text"
                      value={extractedProduct.productName}
                      onChange={(e) => updateProductField('productName', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Brand Name</label>
                    <input
                      type="text"
                      value={extractedProduct.brandName}
                      onChange={(e) => updateProductField('brandName', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">FSSAI License No (14 Digits)</label>
                    <input
                      type="text"
                      maxLength={14}
                      value={extractedProduct.fssaiLicenseNo}
                      onChange={(e) => updateProductField('fssaiLicenseNo', e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Food Category</label>
                    <input
                      type="text"
                      value={extractedProduct.category}
                      onChange={(e) => updateProductField('category', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Net Qty</label>
                      <input
                        type="number"
                        value={extractedProduct.netQuantity}
                        onChange={(e) => updateProductField('netQuantity', Number(e.target.value))}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Unit</label>
                      <select
                        value={extractedProduct.netQuantityUnit}
                        onChange={(e) => updateProductField('netQuantityUnit', e.target.value as NetQuantityUnit)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="g">g</option>
                        <option value="kg">kg</option>
                        <option value="ml">ml</option>
                        <option value="L">L</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Dietary Classification</label>
                    <div className="flex items-center space-x-3 pt-1">
                      <label className="flex items-center space-x-1.5 cursor-pointer text-xs">
                        <input
                          type="radio"
                          name="reviewIsVeg"
                          checked={extractedProduct.isVeg === true}
                          onChange={() => updateProductField('isVeg', true)}
                          className="text-emerald-500"
                        />
                        <span className="text-emerald-400 font-semibold">Vegetarian</span>
                      </label>
                      <label className="flex items-center space-x-1.5 cursor-pointer text-xs">
                        <input
                          type="radio"
                          name="reviewIsVeg"
                          checked={extractedProduct.isVeg === false}
                          onChange={() => updateProductField('isVeg', false)}
                          className="text-rose-500"
                        />
                        <span className="text-rose-400 font-semibold">Non-Vegetarian</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Formulation & Ingredients */}
              <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>2. Ingredients Formulation List</span>
                  </h4>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                      Math.abs(formulationSum - 100) <= 0.1 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    Sum: {formulationSum}%
                  </span>
                </div>

                <div className="space-y-2">
                  {extractedProduct.ingredients.map((ing, idx) => (
                    <div key={ing.id || idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-12 gap-2 items-center text-xs">
                      <div className="col-span-5">
                        <input
                          type="text"
                          value={ing.name}
                          onChange={(e) => updateIngredientField(idx, 'name', e.target.value)}
                          placeholder="Ingredient Name"
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          value={ing.percentage}
                          onChange={(e) => updateIngredientField(idx, 'percentage', Number(e.target.value))}
                          placeholder="%"
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                        />
                      </div>
                      <div className="col-span-3 flex items-center space-x-1">
                        <label className="flex items-center space-x-1 cursor-pointer text-[11px] text-slate-300">
                          <input
                            type="checkbox"
                            checked={ing.isAllergen}
                            onChange={(e) => updateIngredientField(idx, 'isAllergen', e.target.checked)}
                            className="rounded text-emerald-500"
                          />
                          <span>Allergen</span>
                        </label>
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <button onClick={() => removeIngredientField(idx)} className="text-slate-500 hover:text-rose-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={addIngredientField}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800 text-emerald-400 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Ingredient</span>
                </button>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Mandatory Allergen Warning String</label>
                  <input
                    type="text"
                    value={extractedProduct.allergensDeclaredString}
                    onChange={(e) => updateProductField('allergensDeclaredString', e.target.value)}
                    placeholder="e.g. CONTAINS: WHEAT, MILK"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-amber-300 font-medium"
                  />
                </div>
              </div>

              {/* Mandatory Nutrition Panel */}
              <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>3. Mandatory Nutrition Table (Per 100g/ml)</span>
                </h4>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  {[
                    { label: 'Energy (kcal)', key: 'energyKcal' },
                    { label: 'Protein (g)', key: 'proteinG' },
                    { label: 'Carbs (g)', key: 'carbsG' },
                    { label: 'Total Sugars (g)', key: 'totalSugarsG' },
                    { label: 'Added Sugars (g)', key: 'addedSugarsG' },
                    { label: 'Total Fat (g)', key: 'totalFatG' },
                    { label: 'Sat Fat (g)', key: 'satFatG' },
                    { label: 'Trans Fat (g)', key: 'transFatG' },
                    { label: 'Sodium (mg)', key: 'sodiumMg' },
                  ].map((item) => (
                    <div key={item.key} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <label className="block text-[10px] font-semibold text-slate-400">{item.label}</label>
                      <input
                        type="number"
                        value={extractedProduct.nutrition[item.key as keyof Product['nutrition']]}
                        onChange={(e) => updateNutritionField(item.key as any, Number(e.target.value))}
                        className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Proceed Button & Missing Fields Guard */}
              {(() => {
                const readiness = validateProductReadiness(extractedProduct);
                return (
                  <div className="space-y-3 pt-2">
                    {!readiness.isReady && (
                      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
                        <div className="flex items-center space-x-2 font-bold text-amber-400">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                          <span>Missing Mandatory Product Details Before Audit:</span>
                        </div>
                        <ul className="list-disc list-inside text-slate-300 pl-1 space-y-0.5 font-medium">
                          {readiness.missingFields.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        onClick={handleProceedToAudit}
                        disabled={!readiness.isReady}
                        className={`flex items-center space-x-2 px-8 py-3.5 rounded-2xl font-extrabold text-xs shadow-glow-emerald transition-all ${
                          readiness.isReady
                            ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white cursor-pointer'
                            : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60'
                        }`}
                      >
                        <ShieldCheck className="w-5 h-5" />
                        <span>Proceed & Execute FSSAI Compliance Audit</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: FINAL COMPLIANCE AUDIT REPORT */}
      {scannerStep === 'report' && extractedProduct && reportResult && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6" id="scan-report-pdf-area">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-bold text-white font-outfit">Step 3: Final FSSAI Regulatory Audit Report</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                  Verified Audit
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Deterministic validation report executed on your verified soft copy formulation data.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setScannerStep('review')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
              >
                Re-Inspect Fields
              </button>

              <button
                onClick={handleExportPDF}
                disabled={downloadingPDF}
                className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white font-bold text-xs shadow-glow-emerald transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Export Report PDF</span>
              </button>
            </div>
          </div>

          {/* Score Header & Badges */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <h4 className="text-xl font-bold text-white font-outfit">{extractedProduct?.productName}</h4>
              <p className="text-xs text-slate-400">
                Brand: <span className="text-slate-200">{extractedProduct?.brandName}</span> • License:{' '}
                <span className="font-mono text-emerald-400">{extractedProduct?.fssaiLicenseNo || 'Not Specified'}</span>
              </p>
            </div>

            <div
              className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center font-outfit font-extrabold ${
                reportResult.overallScore === 100
                  ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10 shadow-glow-emerald'
                  : reportResult.overallScore >= 60
                  ? 'text-amber-400 border-amber-500/40 bg-amber-500/10'
                  : 'text-rose-400 border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <span className="text-3xl leading-none">{reportResult.overallScore}</span>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-1">Score</span>
            </div>

            <div className="flex items-center space-x-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-xs">
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-lg font-bold text-rose-400 block">{reportResult.criticalCount}</span>
                <span className="text-[9px] text-slate-400 uppercase font-semibold">Critical</span>
              </div>
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-lg font-bold text-amber-400 block">{reportResult.majorCount}</span>
                <span className="text-[9px] text-slate-400 uppercase font-semibold">Major</span>
              </div>
              <div className="text-center px-3">
                <span className="text-lg font-bold text-slate-300 block">{reportResult.minorCount}</span>
                <span className="text-[9px] text-slate-400 uppercase font-semibold">Minor</span>
              </div>
            </div>
          </div>

          {/* Audit Findings List */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white font-outfit flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>FSSAI Regulatory Findings ({reportResult.issues.length})</span>
            </h4>

            {reportResult.issues.length === 0 ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center space-y-2">
                <Award className="w-8 h-8 text-emerald-400 mx-auto" />
                <h5 className="text-sm font-bold text-white">100% FSSAI Compliant!</h5>
                <p className="text-slate-300">Your verified product formulation satisfies all FSSAI labelling clauses.</p>
              </div>
            ) : (
              reportResult.issues.map((issue, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs transition-all hover:border-slate-700"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-emerald-400 font-bold">{issue.ruleCode}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          issue.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : issue.severity === 'MAJOR'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {issue.severity}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAskAI(issue)}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold text-xs border border-amber-500/30 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Ask AI Explainer</span>
                    </button>
                  </div>

                  <p className="text-slate-200 leading-relaxed font-medium">{issue.issueMessage}</p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-900">
                    <div className="flex items-center space-x-1">
                      <BookOpen className="w-3 h-3 text-emerald-400" />
                      <span>{issue.clauseReference}</span>
                    </div>
                    <span className="text-emerald-400 font-semibold">Recommended Fix: {issue.suggestedFix}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* AI Explanation Drawer Modal */}
      {selectedIssueForAI && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white font-outfit">Gemini AI Explainer</h3>
              </div>
              <button onClick={() => setSelectedIssueForAI(null)} className="text-xs text-slate-400 hover:text-white">
                Close
              </button>
            </div>

            {loadingAI ? (
              <NucleusLoader label="Querying Gemini AI Intelligence..." subtext="Analyzing regulatory violations and drafting actionable corrections." size="md" />
            ) : aiExplanation ? (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-slate-200">
                  <span className="font-bold text-amber-400 block mb-1">Explanation:</span>
                  {aiExplanation.plainEnglishExplanation}
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono">
                  <span className="font-bold text-emerald-400 block mb-1">Step-by-Step Fix:</span>
                  {aiExplanation.actionableCorrection}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Raw AI Vision OCR Inspection Modal */}
      {showRawOCRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Code className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white font-outfit">Raw Gemini 1.5 Flash Vision OCR Output</h3>
              </div>
              <button onClick={() => setShowRawOCRModal(false)} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Direct raw response output generated by Gemini 1.5 Flash Vision OCR parsing:
              </p>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 max-h-96 overflow-y-auto font-mono text-xs text-emerald-400 whitespace-pre-wrap leading-relaxed">
                {extractedRawText || 'No raw OCR output captured for this scan.'}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowRawOCRModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

