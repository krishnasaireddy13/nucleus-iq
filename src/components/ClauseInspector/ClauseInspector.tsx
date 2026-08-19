import React, { useState } from 'react';
import { BookOpen, Search, Filter, ShieldCheck, Scale, ExternalLink, Info, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { getStoredCustomRules } from '../../lib/firebase';
import { RegulatoryRule } from '../../types/fssai';

interface ClauseInspectorProps {
  customRules?: RegulatoryRule[];
}

export const ClauseInspector: React.FC<ClauseInspectorProps> = ({ customRules }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Read rules directly from user database
  const activeRulesList = customRules && customRules.length > 0 ? customRules : getStoredCustomRules();

  const filteredClauses = activeRulesList.filter((item) => {
    const matchesSearch =
      item.ruleCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.clauseReference || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.whatShouldBeThere || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header Panel */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white font-outfit">FSSAI Regulatory Clause Library</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                {activeRulesList.length} Rules in Database
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Searchable database catalog of legal mandates under FSSAI Regulations & imported Excel rules.
            </p>
          </div>

          <a
            href="https://www.fssai.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-800 transition-all w-fit"
          >
            <span>Official FSSAI Portal</span>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
          </a>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          {/* Search Bar */}
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Rule ID (e.g. PI-001), clause, or keywords..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto py-1">
            {['ALL', 'Labelling', 'Ingredients', 'Allergens', 'Nutrition', 'Legal Metrology'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-glow-amber'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Clauses Cards List */}
      {filteredClauses.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3 border border-slate-800">
          <BookOpen className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-white font-outfit">No Clauses Found in Database</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your rules library database is currently empty. Go to <span className="text-emerald-400 font-semibold">Custom Rules</span> tab to import your rules catalog (JSON/CSV).
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClauses.map((clause, idx) => (
            <div
              key={clause.ruleCode || idx}
              className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20">
                    {clause.ruleCode}
                  </span>
                  <h3 className="text-base font-bold text-white font-outfit">{clause.title}</h3>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                      clause.severity === 'CRITICAL'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        : clause.severity === 'MAJOR'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                    }`}
                  >
                    {clause.severity}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-900 text-slate-400 text-[10px] font-mono rounded border border-slate-800">
                    {clause.clauseReference}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Requirement (What should be there?)</span>
                  <p className="text-slate-200 leading-relaxed">{clause.whatShouldBeThere || clause.title}</p>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Regulatory Rationale (Why should it be there?)</span>
                  <p className="text-slate-300 leading-relaxed">{clause.whyShouldItBeThere || clause.description}</p>
                </div>

                {clause.whatShouldLabelMateCheck && (
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-cyan-400 block">Inspection Logic (What should LabelMate check?)</span>
                    <p className="text-slate-300 leading-relaxed">{clause.whatShouldLabelMateCheck}</p>
                  </div>
                )}

                {clause.ifAbsentNonCompliant && (
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-rose-400 block">Non-Compliance Warning (If absent)</span>
                    <p className="text-slate-300 leading-relaxed">{clause.ifAbsentNonCompliant}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
