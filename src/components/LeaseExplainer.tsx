import React, { useState } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Zap,
  Info,
  HelpCircle,
} from 'lucide-react';
import { SAMPLE_LEASES } from '../data/mockData';
import { explainLeaseAgreement } from '../services/api';
import { LeaseAnalysisResult } from '../types';

interface LeaseExplainerProps {
  initialText?: string;
  initialName?: string;
}

export const LeaseExplainer: React.FC<LeaseExplainerProps> = ({
  initialText = SAMPLE_LEASES[0].content,
  initialName = SAMPLE_LEASES[0].name,
}) => {
  const [contractText, setContractText] = useState(initialText);
  const [contractName, setContractName] = useState(initialName);
  const [isScanning, setIsScanning] = useState(false);
  const [analysis, setAnalysis] = useState<LeaseAnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleScan = async () => {
    if (!contractText.trim()) return;
    setIsScanning(true);
    try {
      const result = await explainLeaseAgreement(contractText, contractName);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleLoadSample = (sample: typeof SAMPLE_LEASES[0]) => {
    setContractName(sample.name);
    setContractText(sample.content);
    setAnalysis(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                Gemini 2.5 Flash Legal Engine
              </span>
              <span className="text-xs text-indigo-400 font-semibold">Indian Student Tenancy Protection</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight text-white">
              Digital Lease & Agreement Explainer
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Don't get trapped by unfair lock-in forfeitures, inflated ₹14/unit electricity charges, or illegal move-out painting deductions. Paste any draft agreement to detect hidden red flags instantly.
            </p>
          </div>
        </div>

        {/* Quick Sample Presets */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs relative z-10">
          <span className="text-slate-400 font-bold">Load Sample Contract:</span>
          {SAMPLE_LEASES.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleLoadSample(s)}
              className="px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-indigo-950/60 hover:text-indigo-300 text-slate-300 font-semibold transition-all border border-slate-800"
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Input Contract vs AI Legal Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Contract Editor */}
        <div className="lg:col-span-6 bg-slate-900/90 p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-extrabold text-sm text-white font-['Outfit']">
              <FileText className="w-4 h-4 text-purple-400" />
              <span>Rental Agreement Draft</span>
            </div>
            <button
              onClick={() => {
                setContractText('');
                setContractName('Custom Agreement');
                setAnalysis(null);
              }}
              className="text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
            >
              Clear Text
            </button>
          </div>

          <div>
            <input
              type="text"
              value={contractName}
              onChange={(e) => setContractName(e.target.value)}
              placeholder="Agreement Title / PG Name"
              className="w-full px-3.5 py-2 text-xs font-semibold text-white bg-slate-950/80 border border-slate-800 rounded-xl mb-2 focus:border-purple-500 outline-none transition-colors"
            />
            <textarea
              rows={13}
              value={contractText}
              onChange={(e) => setContractText(e.target.value)}
              placeholder="Paste landlord lease agreement clauses or student rules here..."
              className="w-full p-4 text-xs text-slate-300 font-mono bg-slate-950/80 border border-slate-800 rounded-2xl focus:border-purple-500 outline-none leading-relaxed resize-none transition-colors"
            />
          </div>

          <button
            onClick={handleScan}
            disabled={isScanning || !contractText.trim()}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs shadow-lg shadow-purple-600/25 transition-all flex items-center justify-center gap-2"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Scanning Clauses with Gemini 2.5 Flash...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Scan for Hidden Red Flags & Unfair Terms</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: AI Analysis Result */}
        <div className="lg:col-span-6 space-y-4">
          {!analysis && !isScanning ? (
            <div className="bg-slate-900/40 rounded-3xl border-2 border-dashed border-slate-800 p-8 text-center space-y-3 h-full flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
              <h4 className="font-extrabold text-base text-white font-['Outfit']">Ready to Analyze Your Lease</h4>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Click the <span className="font-bold text-purple-400">"Scan for Hidden Red Flags"</span> button to get a clause-by-clause breakdown with risk scores.
              </p>
            </div>
          ) : isScanning ? (
            <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-8 text-center space-y-4 h-full flex flex-col items-center justify-center min-h-[400px]">
              <RefreshCw className="w-10 h-10 text-purple-400 animate-spin" />
              <div>
                <h4 className="font-extrabold text-base text-white font-['Outfit']">Parsing Legal Terms & Indian Rent Precedents</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  Checking sub-meter electricity tariffs, deposit forfeiture clauses, notice periods, and curfew penalties...
                </p>
              </div>
            </div>
          ) : analysis ? (
            <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
              {/* Risk Level Header Meter */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Overall Safety Score</span>
                  <div className="text-3xl font-black text-white flex items-baseline gap-1 font-mono">
                    <span>{analysis.score}</span>
                    <span className="text-xs text-slate-500 font-normal">/100</span>
                  </div>
                </div>

                <div
                  className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-2 ${
                    analysis.riskLevel === 'Low'
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                      : analysis.riskLevel === 'Moderate'
                      ? 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                      : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>{analysis.riskLevel} Risk Tenancy</span>
                </div>
              </div>

              {/* Summary */}
              <p className="text-xs text-slate-300 bg-purple-950/30 p-3.5 rounded-2xl border border-purple-800/40 font-medium leading-relaxed">
                {analysis.summary}
              </p>

              {/* Red Flags Accordion */}
              {analysis.redFlags.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>Detected Red Flags & Unfair Clauses ({analysis.redFlags.length})</span>
                  </div>
                  <div className="space-y-2">
                    {analysis.redFlags.map((flag, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-rose-950/40 rounded-2xl border border-rose-800/40 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-rose-300">{flag.clause}</span>
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-rose-900/60 text-rose-300 border border-rose-700/50 font-mono">
                            {flag.risk} Risk
                          </span>
                        </div>
                        <p className="text-rose-200/90 text-[11px] leading-relaxed">{flag.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Safe Clauses */}
              {analysis.safeClauses.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Favorable & Standard Terms</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300 bg-emerald-950/20 p-3.5 rounded-2xl border border-emerald-800/40">
                    {analysis.safeClauses.map((safe, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>{safe}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* AI Recommendation */}
              <div className="p-4 bg-indigo-950/40 rounded-2xl border border-indigo-800/50 text-xs space-y-1.5">
                <div className="font-bold flex items-center gap-1.5 text-indigo-300">
                  <Zap className="w-4 h-4 text-indigo-400" />
                  <span>Negotiation Strategy Before Signing:</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">{analysis.recommendation}</p>
              </div>

              {/* Copy Analysis Action */}
              <button
                onClick={() => {
                  const text = `CAMPUSNEST AI LEASE SCAN RESULT\nScore: ${analysis.score}/100 (${analysis.riskLevel} Risk)\nSummary: ${analysis.summary}\nRed Flags:\n${analysis.redFlags.map((r) => `- ${r.clause} [${r.risk}]: ${r.explanation}`).join('\n')}\nRecommendation: ${analysis.recommendation}`;
                  navigator.clipboard.writeText(text);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="w-full py-3 px-4 rounded-xl border border-slate-700 bg-slate-950/80 hover:bg-slate-800 text-slate-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                <span>{copied ? 'Copied Summary to Clipboard' : 'Copy Analysis to Share with Parents'}</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
