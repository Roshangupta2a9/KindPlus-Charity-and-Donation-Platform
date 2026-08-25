import React from 'react';
import {
  ShieldCheck,
  GraduationCap,
  Store,
  Phone,
  Lock,
  ArrowRight,
  Sparkles,
  Building2,
  Shirt,
  UtensilsCrossed,
  KeyRound,
  CheckCircle2,
  MapPin,
  Users,
  FileCheck2,
} from 'lucide-react';
import { CampusLocation, UserRole } from '../types';

interface CampusAccessGateProps {
  selectedCampus: CampusLocation;
  onOpenAuthModal: (mode: 'login' | 'register', role?: UserRole) => void;
}

export const CampusAccessGate: React.FC<CampusAccessGateProps> = ({
  selectedCampus,
  onOpenAuthModal,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto py-6 sm:py-10 space-y-8 animate-in fade-in duration-300">
      {/* Top Banner Alert */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>🔒 Access Gated: User Registration Required</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-['Outfit'] tracking-tight text-white">
              Welcome to <span className="text-emerald-400">CampusNest</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              CampusNest is an exclusive verified network for students and authorized campus vendors.
              To explore accommodation, order meal plans, book doorstep laundry, or use AI roommate & lease tools,
              <strong className="text-white"> you must register your verified profile with mobile OTP</strong>.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold text-white">{selectedCampus}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <Phone className="w-3.5 h-3.5 text-indigo-400" />
              <span>SMS OTP Mobile Verification</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Aadhaar / PAN KYC Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Choice Registration Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Student Registration */}
        <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl transition-all group relative overflow-hidden">
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                For College & University Students
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] mt-1">
                Register as Student
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                Unlock verified zero-brokerage PG rooms, student flatmate matching, ₹65/kg doorstep laundry, low-oil tiffins, and AI lease analysis.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Instant Mobile Number SMS OTP Verification</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Campus-verified student roommate directory</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Direct landlord chat with zero brokerage fees</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => onOpenAuthModal('register', 'student')}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-95 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
          >
            <GraduationCap className="w-4 h-4 text-slate-950" />
            <span>Register as Student (with OTP)</span>
            <ArrowRight className="w-4 h-4 text-slate-950 ml-1" />
          </button>
        </div>

        {/* Card 2: Service Provider Registration */}
        <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl transition-all group relative overflow-hidden">
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
              <Store className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-indigo-400">
                For Local Campus Businesses
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] mt-1">
                Register as Service Provider
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                List your PG / Hostel property, offer hostel laundry delivery services, or provide home-style hygienic student tiffin subscriptions.
              </p>
            </div>

            {/* 3 Categories Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
              <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-800">
                <Building2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-slate-300 block">PG Owner</span>
              </div>
              <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-800">
                <Shirt className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-slate-300 block">Laundry Partner</span>
              </div>
              <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-800">
                <UtensilsCrossed className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-slate-300 block">Tiffin Provider</span>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Aadhaar Card, PAN Card & FSSAI Verification</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Direct SMS OTP mobile authentication</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => onOpenAuthModal('register', 'service_provider')}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 active:scale-95 text-white font-black text-sm shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Store className="w-4 h-4 text-white" />
            <span>Register as Service Provider</span>
            <ArrowRight className="w-4 h-4 text-white ml-1" />
          </button>
        </div>
      </div>

      {/* Already registered prompt */}
      <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
            <KeyRound className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Already have a CampusNest account?</h4>
            <p className="text-xs text-slate-400">Sign in with your registered email, mobile number or password.</p>
          </div>
        </div>

        <button
          onClick={() => onOpenAuthModal('login', 'student')}
          className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 mx-auto sm:mx-0"
        >
          <span>Log In to Existing Account</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
        </button>
      </div>

      {/* Supported Colleges Trust Footprint */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center">
          Verified Campus Coverage Network
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            'Vivekananda Global University, Jaipur',
            'Swami Keshwananda Institute of Technology (SKIT), Jaipur',
            'ITS Institute of Engineering, Greater Noida',
            'Maharshi Vishwamitra College, Buxar',
            'Maharshi Chauwan College, Buxar',
            'Cambridge School Chausa, Buxar',
          ].map((col, idx) => (
            <div
              key={idx}
              className="p-3 bg-slate-900/70 border border-slate-800 rounded-xl text-[11px] font-semibold text-slate-300 text-center flex flex-col items-center justify-center gap-1.5"
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span className="line-clamp-2">{col}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
