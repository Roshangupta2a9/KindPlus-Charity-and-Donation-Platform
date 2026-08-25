import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  Sparkles,
  CheckCircle2,
  ThumbsUp,
  RefreshCw,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { PGListing, Review, ReviewSummaryResult } from '../types';
import { summarizeReviews } from '../services/api';
import { syncReviewToSupabase } from '../lib/supabase';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  pg: PGListing | null;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  pg,
}) => {
  const [summary, setSummary] = useState<ReviewSummaryResult | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [newReviewText, setNewReviewText] = useState('');
  const [newStudentName, setNewStudentName] = useState('Roshan Kumar');
  const [newStudentCollege, setNewStudentCollege] = useState('Hansraj College, DU');
  const [newCleanliness, setNewCleanliness] = useState(5);
  const [newFood, setNewFood] = useState(4);
  const [newOwner, setNewOwner] = useState(5);

  const [reviewsList, setReviewsList] = useState<Review[]>([
    {
      id: 'rev-1',
      studentName: 'Priya Sharma',
      studentCollege: 'Miranda House, DU',
      rating: 5,
      dimensionRatings: { cleanliness: 5, foodTaste: 4.8, ownerBehavior: 5, safety: 5, overall: 4.9 },
      comment: 'Super clean rooms and very cooperative warden. The Wi-Fi never cuts off during online project submissions!',
      date: '12 Aug 2026',
      verifiedStudent: true,
      helpfulCount: 24,
    },
    {
      id: 'rev-2',
      studentName: 'Aditya Verma',
      studentCollege: 'SRCC (B.Com Hons)',
      rating: 4.5,
      dimensionRatings: { cleanliness: 4.7, foodTaste: 4.5, ownerBehavior: 4.8, safety: 4.8, overall: 4.7 },
      comment: 'Hudson Lane location is unbeatable. 5 mins walk to metro. Electricity bill is metered properly per room.',
      date: '04 Aug 2026',
      verifiedStudent: true,
      helpfulCount: 19,
    },
  ]);

  useEffect(() => {
    if (isOpen && pg) {
      loadAiSummary();
    }
  }, [isOpen, pg]);

  if (!isOpen || !pg) return null;

  const loadAiSummary = async () => {
    setIsLoadingSummary(true);
    try {
      const data = await summarizeReviews(pg.name, 'PG Accommodation', reviewsList);
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    const overall = Number(((newCleanliness + newFood + newOwner) / 3).toFixed(1));
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      studentName: newStudentName,
      studentCollege: newStudentCollege,
      rating: overall,
      dimensionRatings: {
        cleanliness: newCleanliness,
        foodTaste: newFood,
        ownerBehavior: newOwner,
        safety: 5,
        overall,
      },
      comment: newReviewText,
      date: 'Just now',
      verifiedStudent: true,
      helpfulCount: 1,
    };

    setReviewsList([newRev, ...reviewsList]);
    syncReviewToSupabase(pg.id, newRev);
    setNewReviewText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950/90 border-b border-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base font-['Outfit'] text-white">{pg.name}</h3>
              <span className="text-[10px] bg-emerald-400 text-slate-950 font-black px-2 py-0.5 rounded-full font-mono">
                ★ {pg.ratings.overall}/5
              </span>
            </div>
            <p className="text-xs text-slate-400">Verified Student Reviews & AI Sentiment Digest</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 bg-slate-900/70">
          {/* AI Sentiment Digest Card */}
          <div className="bg-gradient-to-br from-purple-950/40 via-indigo-950/30 to-slate-950/60 border border-purple-800/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-xs text-purple-300">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Gemini 2.5 Flash Review Summarizer</span>
              </div>
              <button
                onClick={loadAiSummary}
                disabled={isLoadingSummary}
                className="text-[10px] text-purple-400 font-bold hover:text-purple-300 flex items-center gap-1 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingSummary ? 'animate-spin' : ''}`} />
                <span>Refresh AI Consensus</span>
              </button>
            </div>

            {isLoadingSummary ? (
              <div className="flex items-center gap-2 text-xs text-purple-400 py-2">
                <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
                <span>Aggregating sentiment across campus reviews...</span>
              </div>
            ) : summary ? (
              <div className="space-y-2.5 text-xs">
                <p className="font-semibold text-slate-200 italic">"{summary.studentConsensus}"</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-emerald-800/40">
                    <span className="font-bold text-emerald-400 text-[11px] block mb-1">👍 Student Pros:</span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {summary.pros.map((p, i) => (
                        <li key={i}>• {p}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-amber-800/40">
                    <span className="font-bold text-amber-400 text-[11px] block mb-1">⚠️ Considerations:</span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {summary.cons.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Multi-Dimensional Ratings Breakdown */}
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Cleanliness</span>
              <span className="font-black text-white font-mono">{pg.ratings.cleanliness}/5</span>
            </div>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Food Taste</span>
              <span className="font-black text-white font-mono">{pg.ratings.foodTaste || 4.5}/5</span>
            </div>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Warden / Owner</span>
              <span className="font-black text-white font-mono">{pg.ratings.ownerBehavior}/5</span>
            </div>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Safety</span>
              <span className="font-black text-white font-mono">{pg.ratings.safety}/5</span>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs text-slate-300">Student Testimonials ({reviewsList.length})</h4>
            {reviewsList.map((rev) => (
              <div key={rev.id} className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white">{rev.studentName}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400">{rev.studentCollege}</span>
                    {rev.verifiedStudent && (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-1.5 py-0.2 rounded font-mono">
                        <ShieldCheck className="w-3 h-3" /> Verified Student
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{rev.date}</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{rev.comment}</p>
                <div className="flex items-center gap-1 text-[10px] text-slate-500 pt-1">
                  <ThumbsUp className="w-3 h-3 text-slate-500" />
                  <span>{rev.helpfulCount} students found this helpful</span>
                </div>
              </div>
            ))}
          </div>

          {/* Add a Verified Review Form */}
          <form onSubmit={handleAddReview} className="p-4 bg-slate-950/90 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="font-bold text-xs text-slate-200">Write a Review for Fellow Students</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Your Name"
                className="px-3 py-2 text-xs bg-slate-900 text-white rounded-xl border border-slate-700 outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={newStudentCollege}
                onChange={(e) => setNewStudentCollege(e.target.value)}
                placeholder="Your College & Year"
                className="px-3 py-2 text-xs bg-slate-900 text-white rounded-xl border border-slate-700 outline-none focus:border-emerald-500"
              />
            </div>
            <textarea
              rows={2}
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              placeholder="Share honest feedback about room condition, food, Wi-Fi, electricity billing..."
              className="w-full p-3 text-xs bg-slate-900 text-white rounded-xl border border-slate-700 outline-none focus:border-emerald-500 resize-none"
            />
            <button
              type="submit"
              className="py-2.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs transition-all shadow-md shadow-emerald-500/20"
            >
              Post Verified Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
