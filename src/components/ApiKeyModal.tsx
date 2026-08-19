import { NucleusButtonSpinner } from './LogoSymbol';
import React, { useState } from 'react';
import { Key, Sparkles, X, Check, ExternalLink, Info, AlertTriangle, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { getStoredGeminiApiKey, setStoredGeminiApiKey, testGeminiApiKey, isValidGeminiKeyFormat } from '../lib/aiExplainer';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState(getStoredGeminiApiKey());
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const isFormatValid = isValidGeminiKeyFormat(apiKey);

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testGeminiApiKey(apiKey);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, message: 'Test failed. Please check your network connection.' });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStoredGeminiApiKey(apiKey);
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-lg animate-fade-in">
      {/* Backdrop click */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg animate-modal-pop">
        <div className="relative rounded-2xl border border-white/[0.10] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.7)]"
          style={{ background: 'linear-gradient(145deg, rgba(12,16,32,0.98) 0%, rgba(18,12,38,0.98) 100%)' }}>

          {/* Gradient top border */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />

          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-white/[0.07]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-violet-500/12 border border-violet-500/25 shadow-glow-violet">
                <Sparkles className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Google AI Studio API Key</h3>
                <p className="text-xs text-slate-500 mt-0.5">Gemini Flash Vision & AI Explainer</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.07] transition-all"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSave} className="p-5 space-y-4">

            {/* Info card */}
            <div className="p-4 rounded-xl border border-white/[0.07] text-xs space-y-2.5" style={{ background: 'rgba(8,12,24,0.80)' }}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <Info className="w-3.5 h-3.5" />
                  Setup Guide
                </span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-violet-400 hover:text-violet-300 font-semibold transition-colors"
                >
                  Get Free Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Supports AI Studio keys{' '}
                <code className="text-amber-300 bg-amber-500/10 px-1 py-0.5 rounded font-mono">AIzaSy...</code>{' '}
                and Cloud keys{' '}
                <code className="text-amber-300 bg-amber-500/10 px-1 py-0.5 rounded font-mono">AQ.Ab8RN...</code>
              </p>
            </div>

            {/* Key input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Gemini API Key
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => { setApiKey(e.target.value); setTestResult(null); }}
                  placeholder="AIzaSy... or AQ.Ab8RN..."
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl font-mono text-xs placeholder-slate-600 focus:outline-none transition-all"
                  style={{
                    background: 'rgba(4,6,18,0.90)',
                    border: '1px solid rgba(255,255,255,0.09)',
                    color: '#F1F5F9',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'rgba(139,92,246,0.55)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.12)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.09)'; e.target.style.boxShadow = 'none'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Format validation */}
            {apiKey.length > 0 && !isFormatValid && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/08 border border-amber-500/20 text-amber-300 text-xs">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <span>Please enter a valid Google AI Studio or Cloud API key format.</span>
              </div>
            )}

            {/* Test result */}
            {testResult && (
              <div className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-medium ${
                testResult.success
                  ? 'bg-emerald-500/08 border-emerald-500/20 text-emerald-300'
                  : 'bg-rose-500/08 border-rose-500/20 text-rose-300'
              }`}>
                {testResult.success
                  ? <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  : <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />}
                <span>{testResult.message}</span>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={handleTestKey}
                disabled={testing || !apiKey}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 transition-all disabled:opacity-40"
                style={{ background: 'rgba(20,28,52,0.80)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                {testing ? (
                  <><NucleusButtonSpinner className="w-3.5 h-3.5" /><span>Testing...</span></>
                ) : (
                  <><Sparkles className="w-3.5 h-3.5 text-violet-400" /><span>Test Connection</span></>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saved}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white transition-all hover:-translate-y-0.5"
                  style={{ background: saved ? 'rgba(16,185,129,0.8)' : 'linear-gradient(135deg, #7C3AED, #8B5CF6)' }}
                >
                  {saved
                    ? <><Check className="w-3.5 h-3.5" /><span>Saved!</span></>
                    : <><Key className="w-3.5 h-3.5" /><span>Save Key</span></>}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

