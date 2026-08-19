import React, { useState, useEffect } from 'react';
import { FSSAILabelAuditPayload } from '../../types/fssaiAudit';
import { SAMPLE_PAYLOADS_MAP } from '../../lib/samplePayloads';
import { validateJsonSchemaAPI } from '../../lib/auditApi';
import {
  Code,
  CheckCircle,
  AlertCircle,
  Copy,
  Check,
  Download,
  Upload,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface JsonEditorProps {
  initialPayload: FSSAILabelAuditPayload;
  onRunAudit: (payload: FSSAILabelAuditPayload) => void;
}

export const JsonEditor: React.FC<JsonEditorProps> = ({ initialPayload, onRunAudit }) => {
  const [jsonText, setJsonText] = useState(() => JSON.stringify(initialPayload, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  const [schemaErrors, setSchemaErrors] = useState<any[]>([]);
  const [isValidSchema, setIsValidSchema] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setJsonText(JSON.stringify(initialPayload, null, 2));
  }, [initialPayload]);

  // Live validation on text change
  const handleTextChange = (text: string) => {
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setParseError(null);

      // Basic client check
      if (!parsed.product_metadata || !parsed.geometry || !parsed.ingredients_panel) {
        setIsValidSchema(false);
        setSchemaErrors([{ message: 'Missing core required fields: product_metadata, geometry, or ingredients_panel.' }]);
      } else {
        setIsValidSchema(true);
        setSchemaErrors([]);
      }
    } catch (err: any) {
      setParseError(err.message || 'Invalid JSON syntax syntax error');
      setIsValidSchema(false);
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonText);
      setJsonText(JSON.stringify(parsed, null, 2));
      setParseError(null);
    } catch (err: any) {
      setParseError('Cannot format: Invalid JSON syntax.');
    }
  };

  const handleLoadSample = (sampleKey: keyof typeof SAMPLE_PAYLOADS_MAP) => {
    const sample = SAMPLE_PAYLOADS_MAP[sampleKey];
    setJsonText(JSON.stringify(sample, null, 2));
    setParseError(null);
    setIsValidSchema(true);
    setSchemaErrors([]);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunAuditClick = async () => {
    try {
      const parsed: FSSAILabelAuditPayload = JSON.parse(jsonText);
      setParseError(null);

      // Trigger schema check against API
      const serverCheck = await validateJsonSchemaAPI(parsed);
      if (!serverCheck.valid && serverCheck.errors) {
        setSchemaErrors(serverCheck.errors);
      }

      onRunAudit(parsed);
    } catch (err: any) {
      setParseError(`Failed to parse JSON before running audit: ${err.message}`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) handleTextChange(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-4">
      {/* Editor Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl glass-card border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              FSSAI JSON Raw Payload Editor
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 font-mono">
                Schema: Draft 2020-12
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Paste or edit FSSAI label JSON with live syntax and Pydantic schema validation.
            </p>
          </div>
        </div>

        {/* Sample Payload Selector */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-xs text-slate-400 font-medium shrink-0">Presets:</span>
          <button
            onClick={() => handleLoadSample('compliant_milk')}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" /> Compliant Milk Powder
          </button>
          <button
            onClick={() => handleLoadSample('non_compliant_bar')}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5"
          >
            <AlertCircle className="w-3.5 h-3.5" /> Non-Compliant Energy Bar
          </button>
        </div>
      </div>

      {/* Editor Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          {parseError ? (
            <span className="text-xs font-semibold text-rose-400 flex items-center gap-1 bg-rose-500/10 px-3 py-1 rounded-lg border border-rose-500/20">
              <AlertCircle className="w-3.5 h-3.5" /> Syntax Error
            </span>
          ) : isValidSchema ? (
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
              <CheckCircle className="w-3.5 h-3.5" /> Schema Valid
            </span>
          ) : (
            <span className="text-xs font-semibold text-amber-400 flex items-center gap-1 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
              <AlertCircle className="w-3.5 h-3.5" /> Schema Warnings ({schemaErrors.length})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleFormat}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Format / Beautify JSON"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Format JSON
          </button>

          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <label className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all">
            <Upload className="w-3.5 h-3.5" /> Import File
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={handleRunAuditClick}
            disabled={Boolean(parseError)}
            className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Run FSSAI Audit
          </button>
        </div>
      </div>

      {/* Parsing / Schema Error Alerts */}
      {parseError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
          <span className="font-bold">JSON Syntax Error:</span> {parseError}
        </div>
      )}

      {schemaErrors.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
          <div className="font-bold flex items-center gap-1">
            <AlertCircle className="w-4 h-4" /> Schema Validation Alerts:
          </div>
          <ul className="list-disc list-inside space-y-0.5 font-mono text-[11px] opacity-90">
            {schemaErrors.map((err, i) => (
              <li key={i}>
                {err.field ? `${err.field}: ` : ''}
                {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Textarea Editor */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/90 shadow-2xl focus-within:border-emerald-500/50">
        <textarea
          value={jsonText}
          onChange={(e) => handleTextChange(e.target.value)}
          spellCheck={false}
          className="w-full h-[520px] p-4 bg-transparent text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-emerald-500/30 selection:text-white"
          placeholder="Paste FSSAI Label Audit JSON payload here..."
        />
      </div>
    </div>
  );
};
