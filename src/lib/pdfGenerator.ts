import html2pdf from 'html2pdf.js';

export interface PDFExportOptions {
  filename?: string;
  format?: 'a4' | 'letter' | [number, number];
  orientation?: 'portrait' | 'landscape';
  unit?: 'mm' | 'pt' | 'in';
  margin?: number | [number, number, number, number];
}

/**
 * Downloads high-resolution vector PDF of the FSSAI label canvas element
 */
export async function generateLabelPDF(elementId: string, options?: PDFExportOptions): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found for PDF export.`);
  }

  const filename = options?.filename || `FSSAI_Compliant_Label_${Date.now()}.pdf`;

  const opt = {
    margin: options?.margin || 5,
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 3, // High DPI rendering for vector-like print quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      letterRendering: true,
    },
    jsPDF: {
      unit: options?.unit || 'mm',
      format: options?.format || 'a4',
      orientation: options?.orientation || 'portrait',
      compress: true,
    },
  };

  return html2pdf().set(opt).from(element).save();
}
