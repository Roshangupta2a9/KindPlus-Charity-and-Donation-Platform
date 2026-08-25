import React, { useState } from 'react';
import {
  Users,
  Sparkles,
  MessageSquare,
  Moon,
  Sun,
  VolumeX,
  Apple,
  Sliders,
  CheckCircle2,
  HeartHandshake,
  Filter,
  Zap,
} from 'lucide-react';
import { RoommateProfile, CampusLocation } from '../types';
import { MOCK_ROOMMATES } from '../data/mockData';

interface RoommateMatcherProps {
  selectedCampus: CampusLocation;
}

export const RoommateMatcher: React.FC<RoommateMatcherProps> = ({ selectedCampus }) => {
  // Student's own quiz preferences
  const [mySleep, setMySleep] = useState<'night_owl' | 'early_bird' | 'flexible'>('night_owl');
  const [myStudy, setMyStudy] = useState<'pin_drop_silence' | 'group_study' | 'background_music'>('background_music');
  const [myFood, setMyFood] = useState<'pure_veg' | 'non_veg_ok' | 'jain' | 'vegan'>('pure_veg');
  const [myCleanliness, setMyCleanliness] = useState<'super_tidy' | 'moderate' | 'relaxed'>('super_tidy');
  const [myAc, setMyAc] = useState<'must_have' | 'cooler_fine' | 'fan_only'>('must_have');
  const [myBudgetMax, setMyBudgetMax] = useState<number>(12000);
  const [quizOpen, setQuizOpen] = useState(false);

  // Compute compatibility score between user preferences and profile
  const calculateCompatibility = (profile: RoommateProfile): number => {
    let score = 50; // base score

    // Sleep matching
    if (profile.sleepSchedule === mySleep) score += 15;
    else if (profile.sleepSchedule === 'flexible' || mySleep === 'flexible') score += 10;
    else score -= 10;

    // Study habit matching
    if (profile.studyHabit === myStudy) score += 15;
    else score += 5;

    // Food preference matching
    if (profile.foodPreference === myFood) score += 10;
    else if (myFood === 'pure_veg' && profile.foodPreference === 'non_veg_ok') score -= 5;
    else score += 5;

    // Cleanliness matching
    if (profile.cleanlinessLevel === myCleanliness) score += 10;
    else score += 5;

    // AC matching
    if (profile.acPreference === myAc) score += 5;

    // Budget overlap
    if (myBudgetMax >= profile.budgetRange.min && myBudgetMax <= profile.budgetRange.max + 3000) {
      score += 10;
    }

    return Math.min(Math.max(score, 45), 98);
  };

  const roommatesWithScore = MOCK_ROOMMATES.map((rm) => ({
    ...rm,
    compatibilityScore: calculateCompatibility(rm),
  })).sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  return (
    <div className="space-y-6">
      {/* Quiz Customizer Banner */}
      <div className="bg-gradient-to-r from-purple-950/80 via-slate-900/90 to-indigo-950/80 border border-purple-800/60 text-white rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                AI Match Engine
              </span>
              <span className="text-xs text-purple-300 font-medium">Campus: {selectedCampus}</span>
            </div>
            <h3 className="text-2xl font-black tracking-tight font-['Outfit'] text-white">
              Find Your Vibe-Matched Roommate & Flatmate
            </h3>
            <p className="text-xs text-slate-300 max-w-xl">
              Prevent room friction before moving in by matching sleep rhythms, study vibes, dietary comfort zones, and AC temperature tolerance.
            </p>
          </div>
          <button
            onClick={() => setQuizOpen(!quizOpen)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-purple-500/25 flex items-center gap-2 transition-all whitespace-nowrap active:scale-95"
          >
            <Sliders className="w-4 h-4" />
            <span>{quizOpen ? 'Close Preference Quiz' : 'Set Your Lifestyle Habits'}</span>
          </button>
        </div>

        {/* Expandable Quiz Panel */}
        {quizOpen && (
          <div className="mt-6 pt-6 border-t border-purple-800/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* Sleep Schedule */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-purple-900/50">
              <label className="font-bold text-purple-200 block mb-2">Sleep Schedule</label>
              <div className="grid grid-cols-3 gap-1 text-[11px]">
                {[
                  { id: 'night_owl', label: '🌙 Night Owl' },
                  { id: 'early_bird', label: '☀️ Early Bird' },
                  { id: 'flexible', label: '⚡ Flexible' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setMySleep(s.id as any)}
                    className={`p-2 rounded-lg text-center font-bold transition-all ${
                      mySleep === s.id
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Study Atmosphere */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-purple-900/50">
              <label className="font-bold text-purple-200 block mb-2">Study Environment</label>
              <div className="grid grid-cols-3 gap-1 text-[11px]">
                {[
                  { id: 'pin_drop_silence', label: '🤫 Silent' },
                  { id: 'background_music', label: '🎧 Lo-Fi' },
                  { id: 'group_study', label: '👥 Group' },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setMyStudy(st.id as any)}
                    className={`p-2 rounded-lg text-center font-bold transition-all ${
                      myStudy === st.id
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Food Diet */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-purple-900/50">
              <label className="font-bold text-purple-200 block mb-2">Dietary Boundary</label>
              <div className="grid grid-cols-3 gap-1 text-[11px]">
                {[
                  { id: 'pure_veg', label: '🥗 Pure Veg' },
                  { id: 'non_veg_ok', label: '🍗 Non-Veg OK' },
                  { id: 'jain', label: '🌱 Jain' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setMyFood(f.id as any)}
                    className={`p-2 rounded-lg text-center font-bold transition-all ${
                      myFood === f.id
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Roommates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {roommatesWithScore.map((student) => {
          const waMsg = `Hi ${student.name}! I saw your roommate profile on CampusNest (${student.college}). I'm also looking for a room in ${student.lookingForRoomIn.join(', ')}. Would you like to connect?`;
          const waUrl = `https://wa.me/${student.contactWhatsapp}?text=${encodeURIComponent(waMsg)}`;

          return (
            <div
              key={student.id}
              className="bg-slate-900/90 rounded-2xl border border-slate-800/90 hover:border-purple-500/40 shadow-xl hover:shadow-2xl transition-all duration-300 p-5 flex flex-col justify-between space-y-4 group"
            >
              <div>
                {/* Header with Avatar & Compatibility Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatar}
                      alt={student.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-purple-500/30 shadow-md group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="font-extrabold text-base text-white font-['Outfit'] group-hover:text-purple-300 transition-colors">
                        {student.name}
                      </h4>
                      <p className="text-xs text-slate-400 font-medium">
                        {student.branch} • {student.college}
                      </p>
                      <span className="text-[10px] text-slate-500 font-mono">{student.year}</span>
                    </div>
                  </div>

                  {/* Score Pill */}
                  <div className="text-right">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black shadow-md ${
                        student.compatibilityScore >= 85
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : student.compatibilityScore >= 70
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{student.compatibilityScore}% Vibe Match</span>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-xs text-slate-300 mt-3 italic bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                  "{student.bio}"
                </p>

                {/* Key Habit Badges */}
                <div className="grid grid-cols-2 gap-2 mt-3 text-[11px] text-slate-300">
                  <div className="bg-slate-950/60 border border-slate-800 px-2.5 py-1.5 rounded-xl flex items-center gap-2">
                    {student.sleepSchedule === 'night_owl' ? (
                      <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span className="capitalize">{student.sleepSchedule.replace('_', ' ')}</span>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-800 px-2.5 py-1.5 rounded-xl flex items-center gap-2">
                    <Apple className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="capitalize">{student.foodPreference.replace('_', ' ')}</span>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-800 px-2.5 py-1.5 rounded-xl flex items-center gap-2">
                    <VolumeX className="w-3.5 h-3.5 text-sky-400" />
                    <span className="capitalize">{student.studyHabit.replace('_', ' ')}</span>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-800 px-2.5 py-1.5 rounded-xl flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span className="capitalize">{student.cleanlinessLevel.replace('_', ' ')}</span>
                  </div>
                </div>

                {/* Looking in areas */}
                <div className="mt-3 text-[11px] text-slate-400">
                  <span className="font-bold text-slate-200">Preferred Localities: </span>
                  {student.lookingForRoomIn.join(', ')}
                </div>

                {/* Interests Pills */}
                <div className="flex flex-wrap gap-1 mt-2">
                  {student.interests.map((tag, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-purple-950/60 border border-purple-800/40 text-purple-300 font-bold px-2 py-0.5 rounded-md font-mono"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Connect Bar */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div className="text-xs">
                  <span className="text-slate-500 block text-[10px]">Monthly Rent Budget</span>
                  <span className="font-mono font-bold text-emerald-400">
                    ₹{student.budgetRange.min.toLocaleString('en-IN')} - ₹
                    {student.budgetRange.max.toLocaleString('en-IN')}
                  </span>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Connect WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
