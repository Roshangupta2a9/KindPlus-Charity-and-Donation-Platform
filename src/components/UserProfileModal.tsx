import React from 'react';
import {
  X,
  User,
  GraduationCap,
  Store,
  Home,
  Shirt,
  UtensilsCrossed,
  ShieldCheck,
  CreditCard,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  LogOut,
  Sparkles,
  CheckCircle2,
  FileCheck,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';
import { AuthUser } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AuthUser | null;
  onLogout: () => void;
  onSwitchToProviderTab?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
  onSwitchToProviderTab,
}) => {
  if (!isOpen || !user) return null;

  const isStudent = user.role === 'student';
  const student = user.studentProfile;
  const provider = user.providerProfile;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800 text-white px-5 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
              isStudent ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-purple-500/10 border border-purple-500/30 text-purple-400'
            }`}>
              {isStudent ? <GraduationCap className="w-5 h-5" /> : <Store className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg font-['Outfit'] text-white">
                {isStudent ? 'Student Account' : 'Service Provider Portal'}
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                {isStudent ? 'Verified University Identity' : 'Verified Campus Vendor & Utility Partner'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Main User Card */}
          <div className="p-4 bg-slate-950/90 rounded-2xl border border-slate-800 flex items-start gap-4">
            <img
              src={isStudent ? student?.photoUrl : provider?.photoUrl}
              alt="User Avatar"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/60 shadow-lg shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-black text-base text-white truncate">
                  {isStudent ? student?.name : provider?.businessName}
                </h4>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  isStudent
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                    : 'bg-purple-950 text-purple-300 border border-purple-500/40'
                }`}>
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {isStudent ? 'Verified Student' : provider?.providerCategory === 'pg_owner' ? 'PG Owner' : provider?.providerCategory === 'laundry_provider' ? 'Laundry Provider' : 'Tiffin Provider'}
                </span>
              </div>

              {!isStudent && provider && (
                <p className="text-xs text-slate-300 font-semibold mt-0.5">Owner: {provider.name}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-400 mt-2">
                <div className="flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{isStudent ? student?.phone : provider?.phone}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Student Specific Section */}
          {isStudent && student && (
            <div className="space-y-3">
              <h5 className="text-xs font-black uppercase tracking-wider text-slate-400 font-mono">
                Academic & Campus Details
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Enrolled College</span>
                  <div className="font-extrabold text-white mt-0.5 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{student.college}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Course & Year</span>
                  <div className="font-extrabold text-white mt-0.5">
                    {student.courseAndYear}
                  </div>
                </div>

                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 sm:col-span-2">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Primary Campus Hub</span>
                  <div className="font-extrabold text-slate-200 mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{student.campus}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Service Provider Specific KYC & Business Credentials */}
          {!isStudent && provider && (
            <div className="space-y-3">
              <h5 className="text-xs font-black uppercase tracking-wider text-purple-300 font-mono flex items-center justify-between">
                <span>Statutory Verification (Aadhaar & PAN)</span>
                <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% UIDAI/NSDL Audited
                </span>
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-950/80 rounded-xl border border-emerald-500/30">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Aadhaar Card No.</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 px-1.5 py-0.5 rounded">
                      VERIFIED
                    </span>
                  </div>
                  <div className="font-mono font-black text-white text-sm mt-1">
                    {provider.aadharNumber || '5421-8890-1204'}
                  </div>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-emerald-500/30">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">PAN Card No.</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 px-1.5 py-0.5 rounded">
                      ACTIVE TAXPAYER
                    </span>
                  </div>
                  <div className="font-mono font-black text-white text-sm mt-1 uppercase">
                    {provider.panNumber || 'ABCDE1234F'}
                  </div>
                </div>
              </div>

              {/* Provider Category Specific Highlights */}
              <div className="p-3.5 bg-purple-950/30 rounded-xl border border-purple-800/40 text-xs space-y-2">
                <div className="font-extrabold text-purple-200 flex items-center gap-1.5">
                  {provider.providerCategory === 'pg_owner' ? (
                    <Home className="w-4 h-4 text-purple-400" />
                  ) : provider.providerCategory === 'laundry_provider' ? (
                    <Shirt className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <UtensilsCrossed className="w-4 h-4 text-amber-400" />
                  )}
                  <span>
                    {provider.providerCategory === 'pg_owner'
                      ? 'PG Accommodation Summary'
                      : provider.providerCategory === 'laundry_provider'
                      ? 'Laundromat Service Setup'
                      : 'Tiffin & Mess Hygiene Profile'}
                  </span>
                </div>

                <p className="text-slate-300 text-xs">
                  <span className="font-bold text-slate-400">Address: </span>
                  {provider.businessAddress}
                </p>

                {provider.pgDetails && (
                  <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">ROOMS</span>
                      <span className="font-bold text-white">{provider.pgDetails.totalRooms} Rooms</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">RENT FROM</span>
                      <span className="font-bold text-emerald-400">₹{provider.pgDetails.startingPrice}/mo</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">POLICY</span>
                      <span className="font-bold text-white uppercase">{provider.pgDetails.genderCategory}</span>
                    </div>
                  </div>
                )}

                {provider.laundryDetails && (
                  <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">PRICE/KG</span>
                      <span className="font-bold text-emerald-400">₹{provider.laundryDetails.perKgPrice}/kg</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">DELIVERY</span>
                      <span className="font-bold text-white">{provider.laundryDetails.turnaroundHours}h Doorstep</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">RADIUS</span>
                      <span className="font-bold text-white">{provider.laundryDetails.freePickupRadiusKm} Km Free</span>
                    </div>
                  </div>
                )}

                {provider.tiffinDetails && (
                  <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">FSSAI LIC</span>
                      <span className="font-bold text-white truncate block">{provider.tiffinDetails.fssaiLicenseNumber}</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">VEG PLAN</span>
                      <span className="font-bold text-emerald-400">₹{provider.tiffinDetails.monthlyPriceVeg}/mo</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[9px]">HYGIENE</span>
                      <span className="font-bold text-amber-400">5-Star Safe</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Actions & Logout */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
