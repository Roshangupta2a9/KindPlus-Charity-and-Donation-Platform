import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Flame,
  Dumbbell,
  Apple,
  RefreshCw,
  CheckCircle2,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { generateMealPlan } from '../services/api';
import { MealPlanResult, CampusLocation } from '../types';

interface AiMealPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCampus: CampusLocation;
  onSelectTiffinPlan?: (planId: string) => void;
}

export const AiMealPlannerModal: React.FC<AiMealPlannerModalProps> = ({
  isOpen,
  onClose,
  selectedCampus,
}) => {
  const [goal, setGoal] = useState<string>('muscle_gain');
  const [diet, setDiet] = useState<string>('pure_veg');
  const [weeklyBudget, setWeeklyBudget] = useState<number>(1200);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<MealPlanResult | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const data = await generateMealPlan(goal, diet, weeklyBudget, selectedCampus);
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/90 via-slate-900 to-orange-950/90 border-b border-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center border border-amber-500/30">
              <Dumbbell className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base font-['Outfit'] text-white">AI Meal & Macro Planner</h3>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30 font-mono">
                  Gemini 2.5 Flash
                </span>
              </div>
              <p className="text-xs text-slate-400">Macro-balanced nutrition tailored for student budgets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 bg-slate-900/70">
          {/* Goal Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">Student Health & Fitness Goal:</label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'muscle_gain', label: '💪 High-Protein Muscle Gain' },
                { id: 'fat_loss', label: '🔥 Fat Loss & Lean Energy' },
                { id: 'exam_focus', label: '🧠 Balanced Digestion (Exam Prep)' },
                { id: 'budget_saver', label: '💰 Max Budget Student Saver' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`p-2.5 rounded-xl border text-left font-semibold transition-all ${
                    goal === g.id
                      ? 'border-amber-500 bg-amber-950/60 text-amber-300 font-bold shadow-sm'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Diet boundary */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">Dietary Boundary:</label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'pure_veg', label: '🥗 Pure Veg' },
                { id: 'non_veg', label: '🍗 Non-Veg / Eggs' },
                { id: 'jain', label: '🌱 Pure Jain' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDiet(d.id)}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                    diet === d.id
                      ? 'border-amber-500 bg-amber-950/60 text-amber-300'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Weekly Budget */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
              <span>Weekly Food Budget:</span>
              <span className="text-amber-400 font-mono font-black">₹{weeklyBudget.toLocaleString('en-IN')}/week</span>
            </div>
            <input
              type="range"
              min={700}
              max={2500}
              step={50}
              value={weeklyBudget}
              onChange={(e) => setWeeklyBudget(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-95 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Calculating Calories & Macros with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Generate Custom Student Meal Blueprint</span>
              </>
            )}
          </button>

          {/* AI Result Display */}
          {result && (
            <div className="p-4 bg-slate-950/90 border border-amber-500/30 rounded-2xl space-y-3 animate-in fade-in">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Recommended Strategy
                  </span>
                  <h4 className="font-extrabold text-sm text-white font-['Outfit']">{result.planName}</h4>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-amber-400 font-mono">{result.weeklyCostEstimate}</span>
                </div>
              </div>

              {/* Macro stats */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-500 block">Daily Target</span>
                  <span className="font-black text-white text-sm font-mono">{result.dailyCalories} kcal</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-500 block">Protein Target</span>
                  <span className="font-black text-emerald-400 text-sm font-mono">~{result.proteinGrams}g / day</span>
                </div>
              </div>

              {/* Tiffin Combo */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                <span className="font-bold text-slate-200">Tiffin Recommendation:</span>
                <p className="text-slate-400">{result.recommendedTiffinPlan}</p>
              </div>

              {/* Actionable Student Tips */}
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-300">Student Hostelite Nutrition Hacks:</span>
                <ul className="space-y-1 text-[11px] text-slate-400">
                  {result.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
