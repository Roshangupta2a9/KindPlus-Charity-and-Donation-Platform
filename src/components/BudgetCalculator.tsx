import React, { useState } from 'react';
import {
  Calculator,
  Home,
  UtensilsCrossed,
  Shirt,
  Train,
  Coffee,
  Sparkles,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CampusLocation } from '../types';

interface BudgetCalculatorProps {
  selectedCampus: CampusLocation;
  onApplyPreset?: (budget: number) => void;
}

export const BudgetCalculator: React.FC<BudgetCalculatorProps> = ({
  selectedCampus,
  onApplyPreset,
}) => {
  const [roomType, setRoomType] = useState<'single' | 'double' | 'triple'>('double');
  const [rentAmount, setRentAmount] = useState<number>(9500);
  const [tiffinPlan, setTiffinPlan] = useState<'ghar_ka_khana' | 'gym_protein' | 'basic_lunch'>('ghar_ka_khana');
  const [foodAmount, setFoodAmount] = useState<number>(3400);
  const [laundryKgPerMonth, setLaundryKgPerMonth] = useState<number>(12);
  const [laundryAmount, setLaundryAmount] = useState<number>(850);
  const [commuteAmount, setCommuteAmount] = useState<number>(1200);
  const [pocketSnacksAmount, setPocketSnacksAmount] = useState<number>(2000);

  const totalMonthlyBudget = rentAmount + foodAmount + laundryAmount + commuteAmount + pocketSnacksAmount;

  const handleRoomTypeChange = (type: 'single' | 'double' | 'triple') => {
    setRoomType(type);
    if (type === 'single') setRentAmount(15000);
    else if (type === 'double') setRentAmount(9500);
    else setRentAmount(7200);
  };

  const handleTiffinChange = (type: 'ghar_ka_khana' | 'gym_protein' | 'basic_lunch') => {
    setTiffinPlan(type);
    if (type === 'ghar_ka_khana') setFoodAmount(3400);
    else if (type === 'gym_protein') setFoodAmount(4600);
    else setFoodAmount(2200);
  };

  const handleLaundryChange = (kg: number) => {
    setLaundryKgPerMonth(kg);
    setLaundryAmount(Math.round(kg * 75));
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900/90 to-teal-950/80 border border-emerald-800/60 text-white rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Student Financial Planner
              </span>
              <span className="text-xs text-emerald-300 font-mono">{selectedCampus}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight font-['Outfit'] text-white">
              Campus Living Cost Calculator
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Calculate exact end-to-end monthly spending combining PG rent, mess subscriptions, doorstep laundry, metro transit, and personal allowances.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-emerald-500/40 p-4 rounded-2xl text-right shrink-0 shadow-lg">
            <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider block">
              Total Monthly Cost
            </span>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
              ₹{totalMonthlyBudget.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400">~₹{Math.round(totalMonthlyBudget / 30)} per day</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Sliders & Selectors */}
        <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-800/90 shadow-xl space-y-5">
          {/* 1. PG Rent Component */}
          <div className="space-y-2 pb-4 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Home className="w-4 h-4 text-emerald-400" />
                <span>1. Accommodation / PG Rent</span>
              </div>
              <span className="text-sm font-black text-emerald-400 font-mono">₹{rentAmount.toLocaleString('en-IN')}/mo</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'single', label: 'Single Studio', cost: 15000 },
                { id: 'double', label: 'Double (Twin)', cost: 9500 },
                { id: 'triple', label: 'Triple (3-Bed)', cost: 7200 },
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleRoomTypeChange(r.id as any)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    roomType === r.id
                      ? 'border-emerald-500 bg-emerald-950/60 text-emerald-300 font-bold shadow-sm'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="block text-[11px] font-extrabold">{r.label}</span>
                  <span className="block text-[10px] text-slate-400 font-mono">₹{r.cost.toLocaleString('en-IN')}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Tiffin & Food */}
          <div className="space-y-2 pb-4 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <UtensilsCrossed className="w-4 h-4 text-amber-400" />
                <span>2. Tiffin & Mess Plan</span>
              </div>
              <span className="text-sm font-black text-amber-400 font-mono">₹{foodAmount.toLocaleString('en-IN')}/mo</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'ghar_ka_khana', label: 'Ghar Ka Khana (2 Meals)', cost: 3400 },
                { id: 'gym_protein', label: 'High Protein Gym Prep', cost: 4600 },
                { id: 'basic_lunch', label: 'Lunch Only Thali', cost: 2200 },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => handleTiffinChange(f.id as any)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    tiffinPlan === f.id
                      ? 'border-amber-500 bg-amber-950/60 text-amber-300 font-bold shadow-sm'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="block text-[11px] font-extrabold leading-tight line-clamp-1">{f.label}</span>
                  <span className="block text-[10px] text-slate-400 font-mono">₹{f.cost.toLocaleString('en-IN')}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Doorstep Laundry */}
          <div className="space-y-2 pb-4 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Shirt className="w-4 h-4 text-teal-400" />
                <span>3. Laundry & Steam Press</span>
              </div>
              <span className="text-sm font-black text-teal-400 font-mono">₹{laundryAmount.toLocaleString('en-IN')}/mo</span>
            </div>

            <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <input
                type="range"
                min={4}
                max={24}
                step={2}
                value={laundryKgPerMonth}
                onChange={(e) => handleLaundryChange(Number(e.target.value))}
                className="flex-1 accent-teal-500 cursor-pointer"
              />
              <span className="text-xs font-bold text-teal-300 font-mono w-20 text-right">
                {laundryKgPerMonth} KG / mo
              </span>
            </div>
          </div>

          {/* 4. Metro / Bus Commute & Study Cafe */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1">
                <Train className="w-3.5 h-3.5 text-indigo-400" />
                <span>Metro / Transit (₹)</span>
              </div>
              <input
                type="number"
                value={commuteAmount}
                onChange={(e) => setCommuteAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-700 bg-slate-950/80 text-white rounded-xl outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1">
                <Coffee className="w-3.5 h-3.5 text-rose-400" />
                <span>Snacks & Leisure (₹)</span>
              </div>
              <input
                type="number"
                value={pocketSnacksAmount}
                onChange={(e) => setPocketSnacksAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-700 bg-slate-950/80 text-white rounded-xl outline-none focus:border-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Visual Breakdown & AI Optimizations */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-800/90 shadow-xl space-y-4">
            <h3 className="font-extrabold text-sm text-white font-['Outfit']">Monthly Spending Breakdown</h3>

            {/* Visual Progress Bars */}
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-medium text-slate-400">PG Accommodation</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {Math.round((rentAmount / totalMonthlyBudget) * 100)}% (₹{rentAmount.toLocaleString('en-IN')})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${(rentAmount / totalMonthlyBudget) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-medium text-slate-400">Tiffin & Daily Meals</span>
                  <span className="font-bold text-amber-400 font-mono">
                    {Math.round((foodAmount / totalMonthlyBudget) * 100)}% (₹{foodAmount.toLocaleString('en-IN')})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${(foodAmount / totalMonthlyBudget) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-medium text-slate-400">Doorstep Laundry</span>
                  <span className="font-bold text-teal-400 font-mono">
                    {Math.round((laundryAmount / totalMonthlyBudget) * 100)}% (₹{laundryAmount.toLocaleString('en-IN')})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all duration-500"
                    style={{ width: `${(laundryAmount / totalMonthlyBudget) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-medium text-slate-400">Commute & Personal</span>
                  <span className="font-bold text-indigo-400 font-mono">
                    {Math.round(((commuteAmount + pocketSnacksAmount) / totalMonthlyBudget) * 100)}% (₹
                    {(commuteAmount + pocketSnacksAmount).toLocaleString('en-IN')})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${((commuteAmount + pocketSnacksAmount) / totalMonthlyBudget) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Student Saving Tips Card */}
          <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-2xl p-4 text-xs text-emerald-200 space-y-2 shadow-lg">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>CampusNest Smart Budget Tips:</span>
            </div>
            <ul className="space-y-2 text-slate-300 text-[11px] leading-relaxed">
              <li className="flex items-start gap-2">
                <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Switch to Double Sharing:</strong> Sharing a room near campus saves ~₹5,500 every single month.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Meal Pause on Weekends:</strong> Going home 2 weekends/month? Toggle Pause Meal in CampusNest to save ~₹480 on renewal.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
