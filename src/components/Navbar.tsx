import React, { useState } from 'react';
import {
  Home,
  Shirt,
  UtensilsCrossed,
  Sparkles,
  MapPin,
  FileText,
  Calculator,
  ShoppingBag,
  Bot,
  Zap,
  ShieldCheck,
  User,
  LogIn,
  UserPlus,
  GraduationCap,
  Store,
  ChevronDown,
  LogOut,
  BadgeCheck,
} from 'lucide-react';
import { CampusLocation, AuthUser, UserRole } from '../types';
import { CAMPUSES } from '../data/mockData';

interface NavbarProps {
  activeTab: 'pg' | 'laundry' | 'tiffin' | 'bookings' | 'ai_tools' | 'budget';
  setActiveTab: (tab: 'pg' | 'laundry' | 'tiffin' | 'bookings' | 'ai_tools' | 'budget') => void;
  selectedCampus: CampusLocation;
  setSelectedCampus: (campus: CampusLocation) => void;
  onOpenAiConcierge: () => void;
  activeOrdersCount: number;
  currentUser: AuthUser | null;
  onOpenAuthModal: (mode: 'login' | 'register', role?: UserRole) => void;
  onOpenProfileModal: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedCampus,
  setSelectedCampus,
  onOpenAiConcierge,
  activeOrdersCount,
  currentUser,
  onOpenAuthModal,
  onOpenProfileModal,
  onLogout,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0b1222]/90 backdrop-blur-xl border-b border-slate-800/80 shadow-2xl">
      {/* Top micro-bar: Student Live Trust Strip */}
      <div className="bg-slate-950/80 text-slate-300 text-[11px] px-4 py-1.5 border-b border-slate-800/50">
        <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              LIVE
            </span>
            <span className="text-slate-300 font-medium hidden sm:inline">
              Zero-Brokerage Student Hostels • ₹65/kg Doorstep Laundry • Low-Oil Homestyle Tiffins
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>Instant UPI & Autopay Ready</span>
            </span>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <span className="text-emerald-400 hidden sm:inline font-mono flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Aadhaar, PAN & FSSAI Verified</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main navigation header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          {/* Brand Logo */}
          <div
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0"
            onClick={() => setActiveTab('pg')}
          >
            <div className="relative">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <Home className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950 stroke-[2.5]" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-950"></span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white font-['Outfit'] group-hover:text-emerald-400 transition-colors">
                  Campus<span className="text-emerald-400">Nest</span>
                </span>
                <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 hidden xs:inline">
                  INDIA
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden lg:block">
                All-in-One Student Living & Utility Super-App
              </p>
            </div>
          </div>

          {/* Campus Selector Dropdown with Neon Indicator */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-800/90 transition-all px-3 py-1.5 rounded-xl border border-slate-700/80 shadow-inner">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value as CampusLocation)}
              className="bg-transparent text-xs font-bold text-slate-200 focus:outline-none cursor-pointer pr-1 appearance-none max-w-[180px] lg:max-w-none truncate"
            >
              {CAMPUSES.map((campus) => (
                <option key={campus} value={campus} className="bg-slate-900 text-slate-200">
                  {campus}
                </option>
              ))}
            </select>
          </div>

          {/* Right Section: AI Concierge + Orders + Auth (Register & Log In) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* AI Concierge Launch Button */}
            <button
              onClick={() => {
                if (!currentUser) {
                  onOpenAuthModal('register', 'student');
                } else {
                  onOpenAiConcierge();
                }
              }}
              className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-1.5 transition-all transform active:scale-95 hover:shadow-emerald-500/40"
            >
              <Bot className="w-4 h-4 text-slate-950 fill-slate-950" />
              <span className="hidden sm:inline">Ask AI Concierge</span>
              <span className="sm:hidden">AI</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-900 animate-spin" />
            </button>

            {/* Bookings / Subscriptions Drawer Pill */}
            <button
              onClick={() => {
                if (!currentUser) {
                  onOpenAuthModal('register', 'student');
                } else {
                  setActiveTab('bookings');
                }
              }}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                activeTab === 'bookings'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:bg-slate-800 hover:text-white'
              }`}
              title="My Orders & Subscriptions"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="hidden lg:inline">Orders</span>
              {activeOrdersCount > 0 && (
                <span className="w-4.5 h-4.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] flex items-center justify-center font-black animate-pulse px-1">
                  {activeOrdersCount}
                </span>
              )}
            </button>

            {/* TOP RIGHT AUTH SECTION: REGISTER & LOG IN */}
            {currentUser ? (
              /* LOGGED IN USER PROFILE PILL */
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-emerald-500/60 transition-all shadow-md group"
                >
                  <img
                    src={
                      currentUser.role === 'student'
                        ? currentUser.studentProfile?.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                        : currentUser.providerProfile?.photoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80'
                    }
                    alt="Profile"
                    className="w-7 h-7 rounded-lg object-cover border border-emerald-400/50"
                  />
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-black text-white leading-tight flex items-center gap-1">
                      <span className="truncate max-w-[90px] md:max-w-[120px]">
                        {currentUser.role === 'student'
                          ? currentUser.studentProfile?.name.split(' ')[0]
                          : currentUser.providerProfile?.businessName.split(' ')[0]}
                      </span>
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    </div>
                    <div className="text-[9px] font-mono text-emerald-400 font-semibold leading-none">
                      {currentUser.role === 'student'
                        ? 'Student'
                        : currentUser.providerProfile?.providerCategory === 'pg_owner'
                        ? 'PG Owner'
                        : currentUser.providerProfile?.providerCategory === 'laundry_provider'
                        ? 'Laundry'
                        : 'Tiffin'}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform" />
                </button>

                {/* Dropdown Menu */}
                {showUserDropdown && (
                  <div
                    className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setShowUserDropdown(false)}
                  >
                    <div className="p-2 border-b border-slate-800 mb-1.5">
                      <div className="font-extrabold text-xs text-white">
                        {currentUser.role === 'student'
                          ? currentUser.studentProfile?.name
                          : currentUser.providerProfile?.businessName}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{currentUser.email}</div>
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Aadhaar & KYC Verified</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenProfileModal();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-slate-200 hover:bg-slate-800 hover:text-emerald-400 flex items-center gap-2 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                      <span>View Account & KYC</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        setActiveTab('bookings');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-slate-200 hover:bg-slate-800 hover:text-emerald-400 flex items-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                      <span>My Orders & Bookings</span>
                    </button>

                    <div className="border-t border-slate-800 my-1"></div>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-950/40 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* NOT LOGGED IN: SHOW REGISTER & LOG IN BUTTONS */
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Log In Button */}
                <button
                  onClick={() => onOpenAuthModal('login', 'student')}
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-400" />
                  <span>Log In</span>
                </button>

                {/* Register Button */}
                <button
                  onClick={() => onOpenAuthModal('register', 'student')}
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                  <UserPlus className="w-3.5 h-3.5 text-slate-950" />
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Domain Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 py-2 overflow-x-auto border-t border-slate-800/60 scrollbar-none">
          {[
            { id: 'pg', label: 'PG & Roommates', icon: Home, accent: 'emerald' },
            { id: 'laundry', label: 'Laundry & Dry Clean', icon: Shirt, accent: 'cyan' },
            { id: 'tiffin', label: 'Tiffin & Meal Plans', icon: UtensilsCrossed, accent: 'amber' },
            { id: 'budget', label: 'Budget Calculator', icon: Calculator, accent: 'emerald' },
            { id: 'ai_tools', label: 'AI Lease & Tools', icon: FileText, accent: 'purple' },
            { id: 'bookings', label: 'Active Bookings', icon: ShoppingBag, accent: 'teal' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (!currentUser) {
                    onOpenAuthModal('register', 'student');
                  } else {
                    setActiveTab(tab.id as any);
                  }
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

