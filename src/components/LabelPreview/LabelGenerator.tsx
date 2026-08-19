import React, { useState, useEffect } from 'react';
import { Product, ComplianceReport } from '../../types/fssai';
import { Download, FileText, Image as ImageIcon, Eye, EyeOff, Stamp, Printer, Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { FSSAILogo } from '../FSSAILogo';
import { Logo } from '../Logo';

interface LabelGeneratorProps {
  product: Product;
  report: ComplianceReport;
  onEditProduct?: () => void;
}

export const LabelGenerator: React.FC<LabelGeneratorProps> = ({ product, report, onEditProduct }) => {
  const [downloading, setDownloading] = useState<'PNG' | 'PDF' | null>(null);
  const [packagingTheme, setPackagingTheme] = useState<'sleek' | 'eco' | 'kraft'>('sleek');
  const [activeLayout, setActiveLayout] = useState<'both' | 'front' | 'back'>('both');
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const dietaryType: 'Veg' | 'Non-Veg' | 'Fortified' | 'None' = (() => {
    if (!product) return 'Veg';
    if (product.claims?.some((c) => c.toLowerCase().includes('fortifi') || c.toLowerCase().includes('+f'))) {
      return 'Fortified';
    }
    return product.isVeg === false ? 'Non-Veg' : 'Veg';
  })();

  useEffect(() => {
    if (!product) return;
    const verificationUrl = `https://foscos.fssai.gov.in/check-license?licenseNo=${product.fssaiLicenseNo || '10020022001234'}&brand=${encodeURIComponent(product.brandName || '')}&prod=${encodeURIComponent(product.productName || '')}&batch=${product.batchInfo?.batchNo || ''}`;
    QRCode.toDataURL(verificationUrl, { width: 140, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.warn('QR Code generation error:', err));
  }, [product]);

  const ingredientsString = (product?.ingredients || [])
    .map((ing) => `${ing.name}${ing.percentage !== undefined && ing.percentage > 0 ? ` (${ing.percentage}%)` : ''}`)
    .join(', ');

  const rda = {
    energy: Math.min(100, Math.round(((product?.nutrition?.energyKcal || 0) / 2000) * 100)),
    protein: Math.min(100, Math.round(((product?.nutrition?.proteinG || 0) / 54) * 100)),
    carbs: Math.min(100, Math.round(((product?.nutrition?.carbsG || 0) / 300) * 100)),
    sugars: Math.min(100, Math.round(((product?.nutrition?.addedSugarsG || 0) / 50) * 100)),
    fat: Math.min(100, Math.round(((product?.nutrition?.totalFatG || 0) / 67) * 100)),
    sodium: Math.min(100, Math.round(((product?.nutrition?.sodiumMg || 0) / 2000) * 100)),
  };

  const handleDownloadPNG = async () => {
    const canvasElement = document.getElementById('label-print-canvas');
    if (!canvasElement) return;

    setDownloading('PNG');
    try {
      const canvas = await html2canvas(canvasElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });

      const link = document.createElement('a');
      link.download = `${product.brandName || 'Product'}_FSSAI_Label_Artwork.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('PNG Download Failed:', err);
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadPDF = async () => {
    const canvasElement = document.getElementById('label-print-canvas');
    if (!canvasElement) return;

    setDownloading('PDF');
    try {
      const canvas = await html2canvas(canvasElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth() - 20;
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth, pdfHeight);
      pdf.save(`${product.brandName || 'Product'}_FSSAI_Regulatory_Label.pdf`);
    } catch (err) {
      console.error('PDF Download Failed:', err);
    } finally {
      setDownloading(null);
    }
  };

  const getThemeStyles = () => {
    switch (packagingTheme) {
      case 'eco':
        return {
          canvasBg: 'bg-[#F4F7F4] text-[#1E3324] border-[#C2D6C6]',
          panelBg: 'bg-white border-[#A9C5AF] shadow-xs',
          innerCard: 'bg-[#EDF4EE] border-[#C8DEC8]',
          badgeBg: 'bg-[#D6E6D8] text-[#1D3B23] border-[#A2C4A7]',
          accentText: 'text-[#1B5E20]',
          border: 'border-[#A9C5AF]',
          tableDivide: 'divide-[#DDEADD]',
          mutedText: 'text-[#4A6B50]',
        };
      case 'kraft':
        return {
          canvasBg: 'bg-[#F7EFE4] text-[#3D2914] border-[#D9C4A7]',
          panelBg: 'bg-[#FDFBF7] border-[#CFB897] shadow-xs',
          innerCard: 'bg-[#F3E7D5] border-[#D8C2A1]',
          badgeBg: 'bg-[#EAD6BB] text-[#3D2914] border-[#CAA87A]',
          accentText: 'text-[#6D4215]',
          border: 'border-[#CFB897]',
          tableDivide: 'divide-[#E8DCCB]',
          mutedText: 'text-[#6E553A]',
        };
      default: // sleek clean white
        return {
          canvasBg: 'bg-white text-slate-900 border-slate-200',
          panelBg: 'bg-slate-50/70 border-slate-200 shadow-xs',
          innerCard: 'bg-white border-slate-200',
          badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
          accentText: 'text-emerald-700',
          border: 'border-slate-300',
          tableDivide: 'divide-slate-200',
          mutedText: 'text-slate-500',
        };
    }
  };

  const theme = getThemeStyles();

  return (
    <div className="space-y-4 text-[#09090B] w-full max-w-full overflow-hidden">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. RESPONSIVE CONTROLS TOOLBAR                                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-3.5 sm:p-5 bg-white border border-[#E4E4E7] flex flex-col gap-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex-shrink-0">
              <Printer className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[#09090B] text-xs sm:text-sm truncate">
                Packaging Label Artwork Canvas
              </h3>
              <p className="text-[11px] text-[#71717A] truncate">
                FSSAI 2020 Statutory Vector Layout
              </p>
            </div>
          </div>

          {/* Quick Export CTAs */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleDownloadPNG}
              disabled={Boolean(downloading)}
              className="btn-modern-secondary text-xs py-1.5 px-2.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden xs:inline">{downloading === 'PNG' ? '...' : 'PNG'}</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={Boolean(downloading)}
              className="btn-modern-primary text-xs py-1.5 px-2.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{downloading === 'PDF' ? '...' : 'PDF'}</span>
            </button>
          </div>
        </div>

        {/* Responsive Options Row */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 text-xs">
          {/* Packaging Style */}
          <div className="flex items-center bg-[#F4F4F5] p-1 rounded-lg border border-[#E4E4E7] overflow-x-auto max-w-full">
            <button
              onClick={() => setPackagingTheme('sleek')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                packagingTheme === 'sleek' ? 'bg-white text-blue-700 font-bold shadow-xs' : 'text-[#52525B]'
              }`}
            >
              White
            </button>
            <button
              onClick={() => setPackagingTheme('eco')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                packagingTheme === 'eco' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Organic
            </button>
            <button
              onClick={() => setPackagingTheme('kraft')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                packagingTheme === 'kraft' ? 'bg-white text-amber-900 font-bold shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Kraft
            </button>
          </div>

          {/* Panel Selector */}
          <div className="flex items-center bg-[#F4F4F5] p-1 rounded-lg border border-[#E4E4E7]">
            <button
              onClick={() => setActiveLayout('both')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                activeLayout === 'both' ? 'bg-white text-[#09090B] font-bold shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Both
            </button>
            <button
              onClick={() => setActiveLayout('front')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                activeLayout === 'front' ? 'bg-white text-[#09090B] font-bold shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Front (PDP)
            </button>
            <button
              onClick={() => setActiveLayout('back')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                activeLayout === 'back' ? 'bg-white text-[#09090B] font-bold shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Back (BIP)
            </button>
          </div>

          {/* Watermark */}
          <button
            onClick={() => setShowWatermark(!showWatermark)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
              showWatermark ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold' : 'bg-[#F4F4F5] text-[#71717A] border-[#E4E4E7]'
            }`}
          >
            Watermark: {showWatermark ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. FULLY RESPONSIVE PRINTABLE CANVAS CONTAINER                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="w-full flex justify-center bg-[#F4F4F5] p-2 sm:p-6 rounded-xl border border-[#E4E4E7] overflow-x-auto">
        <div
          id="label-print-canvas"
          className={`fssai-label-canvas w-full max-w-[680px] p-4 sm:p-7 rounded-xl space-y-5 border shadow-xs relative ${theme.canvasBg}`}
        >
          {/* Official Nucleus IQ Regulatory Watermark (Centered in Background) */}
          {showWatermark && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0 select-none opacity-[0.06]">
              <svg viewBox="0 0 500 200" className="w-[500px] h-[200px] -rotate-12">
                <g transform="translate(60, 40) scale(1.2)">
                  <rect x="12" y="22" width="13" height="58" rx="6.5" fill="#0284C7" />
                  <path d="M 18.5 29 L 52 74 C 55 78, 61 78, 64 74 L 98 16" fill="none" stroke="#059669" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="98" cy="16" r="8" fill="#10B981" />
                </g>
                <text x="230" y="95" fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" fontWeight="900" fontSize="34" fill="#0F172A" letterSpacing="4">NUCLEUS IQ</text>
                <text x="230" y="125" fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" fontWeight="800" fontSize="13" fill="#0284C7" letterSpacing="6">STATUTORY APPROVED</text>
              </svg>
            </div>
          )}

          {/* ============================================================ */}
          {/* FRONT DISPLAY PANEL (PDP)                                    */}
          {/* ============================================================ */}
          {(activeLayout === 'both' || activeLayout === 'front') && (
            <div className={`border ${theme.border} p-4 sm:p-6 rounded-xl space-y-4 relative ${theme.panelBg}`}>
              <div className="flex items-center justify-between border-b pb-2.5 border-slate-300/40">
                <span className={`text-[9px] font-black uppercase tracking-wider ${theme.mutedText}`}>
                  Principal Display Panel (PDP) · FSSAI Reg. 2.2.1
                </span>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  APPROVED
                </span>
              </div>

              {/* Header: Logo & Dietary Icon */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Logo size="sm" showSubtitle={false} variant="light" />
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] mt-2">
                    {product.brandName || 'NUTRIPURE'}
                  </div>
                </div>

                {/* Dietary Symbol */}
                <div className="flex flex-col items-center flex-shrink-0">
                  {dietaryType === 'Veg' ? (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-emerald-600 p-1 flex items-center justify-center bg-white rounded-md shadow-xs">
                      <div className="w-4 h-4 rounded-full bg-emerald-600" />
                    </div>
                  ) : dietaryType === 'Non-Veg' ? (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-[#8B4513] p-1 flex items-center justify-center bg-white rounded-md shadow-xs">
                      <div className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[13px] border-b-[#8B4513]" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-blue-600 p-0.5 flex items-center justify-center bg-white rounded-md text-blue-600 font-bold text-xs">
                      +F
                    </div>
                  )}
                  <span className="text-[8px] font-bold uppercase tracking-wider mt-0.5 text-emerald-700">
                    {dietaryType === 'Veg' ? '100% VEG' : dietaryType === 'Non-Veg' ? 'NON-VEG' : 'FORTIFIED'}
                  </span>
                </div>
              </div>

              {/* Product Title */}
              <div className="space-y-1 py-1">
                <h2 className="text-xl sm:text-2xl font-black text-[#09090B] tracking-tight leading-tight">
                  {product.productName || 'Almond Flavoured Milk Drink'}
                </h2>
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {product.category || 'Dairy Beverage'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                    FCS {product.fcsCode || '01.1.2'}
                  </span>
                </div>
              </div>

              {/* Bottom Declarations */}
              <div className="flex items-end justify-between border-t pt-3 border-slate-300/50 flex-wrap gap-2">
                <div>
                  <span className="text-[9px] font-bold uppercase text-[#71717A] block">Net Quantity</span>
                  <div className="text-xl sm:text-2xl font-black font-mono text-[#09090B]">{product.netQuantity || '200 ml'}</div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="text-[8px] font-bold uppercase block text-emerald-700">FSSAI Lic. No.</span>
                    <span className="text-xs font-mono font-bold text-[#09090B]">{product.fssaiLicenseNo || '10020022001234'}</span>
                  </div>
                  <div className="p-1 rounded bg-white border border-slate-200 shadow-xs">
                    <FSSAILogo size="xs" variant="color" showSubtext={false} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* BACK INFORMATION PANEL (BIP)                                 */}
          {/* ============================================================ */}
          {(activeLayout === 'both' || activeLayout === 'back') && (
            <div className={`border ${theme.border} p-4 sm:p-6 rounded-xl space-y-4 relative ${theme.panelBg}`}>
              <div className="flex items-center justify-between border-b pb-2.5 border-slate-300/40">
                <span className={`text-[9px] font-black uppercase tracking-wider ${theme.mutedText}`}>
                  Back Information Panel (BIP) · Statutory Declarations
                </span>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  MANDATORY
                </span>
              </div>

              {/* Ingredients & Allergens */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                  <span className="text-[9.5px] font-bold uppercase text-[#71717A] block">
                    Ingredients (Descending Weight)
                  </span>
                  <p className="text-xs text-[#18181B] leading-relaxed">
                    {ingredientsString || 'Water, Milk Solids, Almond Paste (5%), Sugar, Emulsifier (INS 322), Stabilizer (INS 407).'}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-white border border-amber-200 space-y-1">
                  <span className="text-[9.5px] font-bold uppercase text-amber-800 block">
                    Allergen Declaration
                  </span>
                  <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                    CONTAINS MILK &amp; TREE NUTS (ALMONDS).
                  </p>
                </div>
              </div>

              {/* Nutrition Table */}
              <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                <div className="flex items-center justify-between border-b pb-1.5 border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-[#09090B]">
                    Nutritional Info (Per 100 ml)
                  </span>
                  <span className="text-[9px] text-[#71717A]">% RDA for 2000 kcal Diet</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[9.5px] font-bold uppercase text-[#71717A]">
                        <th className="py-1">Nutrient</th>
                        <th className="py-1 text-right">Per 100ml</th>
                        <th className="py-1 text-right">% RDA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[#18181B]">
                      <tr>
                        <td className="py-1 font-semibold">Energy (kcal)</td>
                        <td className="py-1 text-right font-mono">{product.nutrition?.energyKcal || 82}</td>
                        <td className="py-1 text-right font-mono font-bold text-emerald-700">{rda.energy}%</td>
                      </tr>
                      <tr>
                        <td className="py-1 font-semibold">Protein (g)</td>
                        <td className="py-1 text-right font-mono">{product.nutrition?.proteinG || 3.4}</td>
                        <td className="py-1 text-right font-mono font-bold text-emerald-700">{rda.protein}%</td>
                      </tr>
                      <tr>
                        <td className="py-1 font-semibold">Carbohydrates (g)</td>
                        <td className="py-1 text-right font-mono">{product.nutrition?.carbsG || 11.2}</td>
                        <td className="py-1 text-right font-mono font-bold text-emerald-700">{rda.carbs}%</td>
                      </tr>
                      <tr>
                        <td className="py-1 pl-2 text-[#71717A]">— Added Sugars (g)</td>
                        <td className="py-1 text-right font-mono">{product.nutrition?.addedSugarsG || 7.5}</td>
                        <td className="py-1 text-right font-mono font-bold text-amber-700">{rda.sugars}%</td>
                      </tr>
                      <tr>
                        <td className="py-1 font-semibold">Total Fat (g)</td>
                        <td className="py-1 text-right font-mono">{product.nutrition?.totalFatG || 2.8}</td>
                        <td className="py-1 text-right font-mono font-bold text-emerald-700">{rda.fat}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Batch Info */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[8.5px] uppercase font-bold text-[#71717A] block">Batch No</span>
                  <p className="font-mono font-bold text-[11px] truncate text-[#09090B]">{product.batchInfo?.batchNo || 'LOT-2026'}</p>
                </div>
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[8.5px] uppercase font-bold text-[#71717A] block">Mfg Date</span>
                  <p className="font-mono font-bold text-[11px] truncate text-[#09090B]">{product.batchInfo?.mfgDate || '10/08/2026'}</p>
                </div>
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[8.5px] uppercase font-bold text-[#71717A] block">Best Before</span>
                  <p className="font-mono font-bold text-[11px] truncate text-emerald-700">{product.batchInfo?.expiryDate || '6 Months'}</p>
                </div>
              </div>

              {/* Manufacturer & FoSCoS QR */}
              <div className="p-3 rounded-lg bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <span className="text-[9px] uppercase font-bold text-[#71717A] block">Marketed By</span>
                  <p className="font-bold text-xs text-[#09090B] truncate">{product.manufacturerDetails?.name || 'Nucleus Pure Foods India Pvt Ltd'}</p>
                  <p className="text-[10px] text-[#52525B] line-clamp-1">Gurugram, Haryana - 122015, India.</p>
                </div>

                {qrCodeDataUrl && (
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <img src={qrCodeDataUrl} alt="QR" className="w-12 h-12 border border-slate-200 rounded p-0.5 bg-white flex-shrink-0" />
                    <div className="text-[10px] text-[#71717A]">
                      <div className="font-bold text-[#09090B]">Helpline</div>
                      <div>1800-11-2026</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
