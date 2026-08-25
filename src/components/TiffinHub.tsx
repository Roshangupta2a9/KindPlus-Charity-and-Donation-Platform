import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Sparkles,
  Flame,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Clock,
  ChevronRight,
  Zap,
  Info,
  Apple,
} from 'lucide-react';
import {
  TiffinPlan,
  TiffinSubscription,
  CampusLocation,
  DietaryType,
  MealType,
  DayMenu,
} from '../types';
import { MOCK_TIFFIN_PLANS } from '../data/mockData';

interface TiffinHubProps {
  selectedCampus: CampusLocation;
  activeSubscriptions: TiffinSubscription[];
  onSubscribePlan: (plan: TiffinPlan, duration: 'weekly' | 'monthly') => void;
  onTogglePauseDate: (subscriptionId: string, dateStr: string) => void;
  onOpenMealPlanner: () => void;
}

export const TiffinHub: React.FC<TiffinHubProps> = ({
  selectedCampus,
  activeSubscriptions,
  onSubscribePlan,
  onTogglePauseDate,
  onOpenMealPlanner,
}) => {
  const [selectedDiet, setSelectedDiet] = useState<DietaryType | 'all'>('all');
  const [selectedDuration, setSelectedDuration] = useState<'weekly' | 'monthly'>('monthly');
  const [selectedPlanForMenu, setSelectedPlanForMenu] = useState<TiffinPlan | null>(
    MOCK_TIFFIN_PLANS[0]
  );
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  const filteredPlans = MOCK_TIFFIN_PLANS.filter((p) => {
    if (selectedDiet !== 'all' && p.dietary !== selectedDiet) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950/80 via-slate-900/90 to-orange-950/80 border border-amber-800/60 text-white rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                FSSAI Certified Kitchens
              </span>
              <span className="text-xs text-amber-300 font-mono">Hot Doorstep Hostel Delivery</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight font-['Outfit'] text-white">
              Tiffin & Meal Subscriptions
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Homestyle low-oil ghar ka khana, Jain satvik boxes & gym high-protein meal prep. Enjoy instant credit rollover with 1-click meal pause.
            </p>
          </div>

          <button
            onClick={onOpenMealPlanner}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all active:scale-95 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>AI Student Diet & Macro Planner</span>
          </button>
        </div>
      </div>

      {/* Active Subscriptions Management with "Pause Meal" Calendar Banner */}
      {activeSubscriptions.length > 0 && (
        <div className="bg-slate-900/90 rounded-2xl border border-amber-500/30 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 className="font-extrabold text-sm text-white font-['Outfit']">Your Active Meal Subscription</h3>
            </div>
            <div className="text-xs text-emerald-300 bg-emerald-950/60 px-3 py-1 rounded-full font-bold border border-emerald-800/60 font-mono">
              ₹{activeSubscriptions[0].creditAdjustedRs} Rollover Credit Accumulated
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 text-xs">
              <span className="font-extrabold text-white text-sm block">{activeSubscriptions[0].planName}</span>
              <div className="text-slate-400">Delivering to: {activeSubscriptions[0].deliveryAddress}</div>
              <div className="text-emerald-400 font-bold font-mono">
                Status: {activeSubscriptions[0].status.toUpperCase()} • Autopay Active
              </div>
            </div>

            {/* Interactive Pause Dates Selector */}
            <div className="md:col-span-2 p-3.5 bg-amber-950/30 rounded-xl border border-amber-800/40 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <PauseCircle className="w-4 h-4 text-amber-400" />
                  <span>Pause Upcoming Meals (Going home or eating out?)</span>
                </span>
                <span className="text-[11px] text-amber-400/80 font-medium">Click a date to pause/resume</span>
              </div>

              {/* Sample 7 upcoming days toggle */}
              <div className="grid grid-cols-7 gap-1.5 pt-1">
                {[
                  { dateStr: '2026-08-25', day: 'Tue', label: '25 Aug' },
                  { dateStr: '2026-08-26', day: 'Wed', label: '26 Aug' },
                  { dateStr: '2026-08-27', day: 'Thu', label: '27 Aug' },
                  { dateStr: '2026-08-28', day: 'Fri', label: '28 Aug' },
                  { dateStr: '2026-08-29', day: 'Sat', label: '29 Aug' },
                  { dateStr: '2026-08-30', day: 'Sun', label: '30 Aug' },
                  { dateStr: '2026-08-31', day: 'Mon', label: '31 Aug' },
                ].map((d) => {
                  const isPaused = activeSubscriptions[0].pausedDates.includes(d.dateStr);
                  return (
                    <button
                      key={d.dateStr}
                      onClick={() => onTogglePauseDate(activeSubscriptions[0].id, d.dateStr)}
                      className={`p-2 rounded-xl text-center border transition-all ${
                        isPaused
                          ? 'bg-rose-950/80 border-rose-600 text-rose-300 font-bold'
                          : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-amber-500/50'
                      }`}
                    >
                      <span className="block text-[10px] text-slate-500 font-medium">{d.day}</span>
                      <span className="block text-xs font-bold">{d.label.split(' ')[0]}</span>
                      <span className="block text-[9px] mt-0.5 font-bold font-mono">
                        {isPaused ? 'PAUSED' : 'ACTIVE'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dietary Filters & Duration Selector */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-2 border-b border-slate-800">
        {/* Diet Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            { id: 'all', label: 'All Cuisines' },
            { id: 'pure_veg', label: '🥗 Pure Veg Ghar Ka Khana' },
            { id: 'high_protein', label: '💪 High-Protein Gym Prep' },
            { id: 'jain', label: '🌱 Jain & Satvik' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedDiet(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedDiet === tab.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Duration Switcher */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs font-semibold shrink-0">
          <button
            onClick={() => setSelectedDuration('weekly')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              selectedDuration === 'weekly' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400'
            }`}
          >
            Weekly (7 Days)
          </button>
          <button
            onClick={() => setSelectedDuration('monthly')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              selectedDuration === 'monthly'
                ? 'bg-amber-500 text-slate-950 shadow-sm font-black'
                : 'text-slate-400'
            }`}
          >
            Monthly (30 Days • Save 20%)
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredPlans.map((plan) => {
          const price = selectedDuration === 'weekly' ? plan.priceWeekly : plan.priceMonthly;
          const isSelectedForMenu = selectedPlanForMenu?.id === plan.id;

          return (
            <div
              key={plan.id}
              className={`bg-slate-900/80 backdrop-blur-xl rounded-2xl border-2 transition-all p-5 flex flex-col justify-between space-y-4 ${
                isSelectedForMenu
                  ? 'border-amber-500 shadow-xl shadow-amber-500/10 ring-2 ring-amber-500/30'
                  : 'border-slate-800/90 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Image & Badges */}
                <div className="relative h-44 rounded-xl overflow-hidden mb-3 bg-slate-950">
                  <img
                    src={plan.photos[0]}
                    alt={plan.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span className="text-[10px] font-bold bg-slate-950/80 backdrop-blur-xs text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-md font-mono">
                      FSSAI: {plan.fssaiLicense}
                    </span>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-md text-[11px] font-black shadow-md">
                    ★ {plan.rating} ({plan.reviewCount})
                  </div>
                </div>

                {/* Plan Header */}
                <h3 className="font-extrabold text-lg text-white font-['Outfit'] leading-tight">{plan.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{plan.vendorName}</p>

                {/* Price Display */}
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-amber-400 font-mono">₹{price.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-400 font-medium">/ {selectedDuration}</span>
                </div>

                {/* Key Features */}
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlanForMenu(plan);
                    setSelectedDayIdx(0);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-slate-300 text-xs font-bold transition-all"
                >
                  View 7-Day Rotational Menu ↓
                </button>

                <button
                  type="button"
                  onClick={() => onSubscribePlan(plan, selectedDuration)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <span>Subscribe with UPI Autopay</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 7-DAY ROTATIONAL MENU EXPLORER */}
      {selectedPlanForMenu && (
        <div className="bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-800/90 p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Rotational Menu Explorer
                </span>
                <span className="text-xs text-slate-600">•</span>
                <span className="text-xs font-bold text-slate-200">{selectedPlanForMenu.name}</span>
              </div>
              <h3 className="text-base font-extrabold text-white mt-0.5 font-['Outfit']">
                Fresh Daily Meals Prepared Every Morning & Evening
              </h3>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Lunch: {selectedPlanForMenu.deliveryTimings.lunch}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Dinner: {selectedPlanForMenu.deliveryTimings.dinner}</span>
              </span>
            </div>
          </div>

          {/* Days Switcher */}
          <div className="grid grid-cols-7 gap-1.5">
            {selectedPlanForMenu.weeklyMenu.map((dayItem, idx) => (
              <button
                key={dayItem.day}
                onClick={() => setSelectedDayIdx(idx)}
                className={`py-2 px-1 rounded-xl text-center border transition-all ${
                  selectedDayIdx === idx
                    ? 'bg-amber-500 border-amber-500 text-slate-950 font-black shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span className="block text-[11px] font-bold">{dayItem.day.slice(0, 3)}</span>
              </button>
            ))}
          </div>

          {/* Active Day Menu Card */}
          {selectedPlanForMenu.weeklyMenu[selectedDayIdx] && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Breakfast */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-amber-400 tracking-wider">
                  Morning Breakfast (Optional Add-on)
                </span>
                <p className="text-xs font-bold text-slate-200 leading-relaxed">
                  {selectedPlanForMenu.weeklyMenu[selectedDayIdx].breakfast}
                </p>
              </div>

              {/* Lunch */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-orange-400 tracking-wider">
                  College Lunch Thali
                </span>
                <p className="text-xs font-bold text-slate-200 leading-relaxed">
                  {selectedPlanForMenu.weeklyMenu[selectedDayIdx].lunch}
                </p>
              </div>

              {/* Dinner */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-teal-400 tracking-wider">
                  Hostel Dinner Thali
                </span>
                <p className="text-xs font-bold text-slate-200 leading-relaxed">
                  {selectedPlanForMenu.weeklyMenu[selectedDayIdx].dinner}
                </p>
              </div>

              {/* Nutritional Macro Strip */}
              <div className="md:col-span-3 bg-slate-950/90 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>
                    Estimated Nutrition: ~
                    <strong className="text-white font-mono">
                      {selectedPlanForMenu.weeklyMenu[selectedDayIdx].caloriesApprox} kcal
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-black px-2.5 py-0.5 rounded-md font-mono">
                    ~{selectedPlanForMenu.weeklyMenu[selectedDayIdx].proteinApproxGrams}g Protein
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
