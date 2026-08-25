import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PgFinder } from './components/PgFinder';
import { LaundryHub } from './components/LaundryHub';
import { TiffinHub } from './components/TiffinHub';
import { BudgetCalculator } from './components/BudgetCalculator';
import { LeaseExplainer } from './components/LeaseExplainer';
import { MyBookingsDrawer } from './components/MyBookingsDrawer';
import { PaymentModal } from './components/PaymentModal';
import { AiConciergeModal } from './components/AiConciergeModal';
import { AiMealPlannerModal } from './components/AiMealPlannerModal';
import { ReviewModal } from './components/ReviewModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { CampusAccessGate } from './components/CampusAccessGate';
import { AdminPanelModal } from './components/AdminPanelModal';

import {
  MOCK_PGS,
  MOCK_TIFFIN_PLANS,
  INITIAL_LAUNDRY_ORDERS,
  INITIAL_TIFFIN_SUBSCRIPTIONS,
  INITIAL_PAYMENTS,
  CAMPUSES,
} from './data/mockData';

import {
  CampusLocation,
  PGListing,
  RoomOption,
  LaundryOrder,
  TiffinPlan,
  TiffinSubscription,
  PaymentTransaction,
  AuthUser,
  UserRole,
} from './types';
import {
  isSupabaseConfigured,
  syncLaundryOrderToSupabase,
  syncTiffinSubscriptionToSupabase,
  fetchLaundryOrdersFromSupabase,
  fetchTiffinSubscriptionsFromSupabase,
  fetchPgListingsFromSupabase,
} from './lib/supabase';

import {
  Home,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Phone,
  MessageSquare,
  Bot,
  Sparkles,
  CheckCircle2,
  FileText,
  HeartHandshake,
} from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'pg' | 'laundry' | 'tiffin' | 'bookings' | 'ai_tools' | 'budget'>('pg');
  const [selectedCampus, setSelectedCampus] = useState<CampusLocation>('Vivekananda Global University, Jaipur');

  // Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('campusnest_auth_user');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [authModalRole, setAuthModalRole] = useState<UserRole>('student');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  // Track all registered users in session
  const [registeredUsersList, setRegisteredUsersList] = useState<AuthUser[]>(() => {
    try {
      const saved = localStorage.getItem('campusnest_registered_users');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Persistence States
  const [pgListings, setPgListings] = useState<PGListing[]>(MOCK_PGS);

  const [laundryOrders, setLaundryOrders] = useState<LaundryOrder[]>(() => {
    try {
      const saved = localStorage.getItem('campusnest_laundry_orders');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_LAUNDRY_ORDERS;
  });

  const [tiffinSubscriptions, setTiffinSubscriptions] = useState<TiffinSubscription[]>(() => {
    try {
      const saved = localStorage.getItem('campusnest_tiffin_subs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_TIFFIN_SUBSCRIPTIONS;
  });

  const [paymentTransactions, setPaymentTransactions] = useState<PaymentTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('campusnest_txns');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_PAYMENTS;
  });

  // Fetch Supabase data on mount if configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    (async () => {
      try {
        const remotePgs = await fetchPgListingsFromSupabase();
        if (remotePgs && remotePgs.length > 0) {
          setPgListings(remotePgs);
        }

        const studentPhone = currentUser?.role === 'student' ? currentUser.studentProfile?.phone : undefined;
        const remoteLaundry = await fetchLaundryOrdersFromSupabase(studentPhone);
        if (remoteLaundry && remoteLaundry.length > 0) {
          setLaundryOrders(remoteLaundry);
        }

        const remoteTiffins = await fetchTiffinSubscriptionsFromSupabase(studentPhone);
        if (remoteTiffins && remoteTiffins.length > 0) {
          setTiffinSubscriptions(remoteTiffins);
        }
      } catch (err) {
        console.warn('[Supabase Initial Fetch Error]', err);
      }
    })();
  }, [currentUser]);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('campusnest_laundry_orders', JSON.stringify(laundryOrders));
      localStorage.setItem('campusnest_tiffin_subs', JSON.stringify(tiffinSubscriptions));
      localStorage.setItem('campusnest_txns', JSON.stringify(paymentTransactions));
      if (currentUser) {
        localStorage.setItem('campusnest_auth_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('campusnest_auth_user');
      }
    } catch {}
  }, [laundryOrders, tiffinSubscriptions, paymentTransactions, currentUser]);

  // Auth Handlers
  const handleOpenAuthModal = (mode: 'login' | 'register' = 'login', role: UserRole = 'student') => {
    setAuthModalMode(mode);
    setAuthModalRole(role);
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: AuthUser, message: string) => {
    setCurrentUser(user);
    setRegisteredUsersList((prev) => {
      const exists = prev.some((u) => u.id === user.id || u.email === user.email);
      const updated = exists
        ? prev.map((u) => (u.id === user.id || u.email === user.email ? user : u))
        : [user, ...prev];
      try {
        localStorage.setItem('campusnest_registered_users', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    showToast(message);
  };

  const handleUpdateLaundryStatus = (orderId: string, status: LaundryOrder['status']) => {
    setLaundryOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = {
            ...o,
            status,
            statusTimeline: [
              ...(o.statusTimeline || []),
              {
                status,
                time: 'Just now',
                completed: true,
                note: `Admin updated status to ${status.replace('_', ' ')}`,
              },
            ],
          };
          syncLaundryOrderToSupabase(updated);
          return updated;
        }
        return o;
      })
    );
    showToast(`Updated laundry order #${orderId.slice(-6)} status to ${status.replace('_', ' ')}.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('campusnest_auth_user');
    } catch {}
    showToast('Logged out of CampusNest successfully.');
  };

  // Modals & Drawers
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState<{
    title: string;
    amount: number;
    serviceType: 'pg_booking' | 'laundry_order' | 'tiffin_sub';
    isRecurringMandate?: boolean;
    mandateCycleDesc?: string;
    onSuccessCallback?: (txn: PaymentTransaction) => void;
  }>({
    title: '',
    amount: 0,
    serviceType: 'pg_booking',
  });

  const [isAiConciergeOpen, setIsAiConciergeOpen] = useState(false);
  const [isAiMealPlannerOpen, setIsAiMealPlannerOpen] = useState(false);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);
  const [selectedPgForReviews, setSelectedPgForReviews] = useState<PGListing | null>(null);

  const [leaseScanText, setLeaseScanText] = useState<string | undefined>(undefined);
  const [leaseScanName, setLeaseScanName] = useState<string | undefined>(undefined);

  // Global Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Handlers: PG Booking
  const handleBookPg = (pg: PGListing, roomOption: RoomOption, mode: 'visit' | 'advance') => {
    if (mode === 'visit') {
      showToast(`🗓️ Physical visit scheduled for ${pg.name} (${roomOption.label})! Landlord will contact you.`);
    } else {
      // Open Payment Modal for Token Advance (₹1,000)
      setPaymentData({
        title: `${pg.name} - ${roomOption.label} Token Advance`,
        amount: 1000,
        serviceType: 'pg_booking',
        isRecurringMandate: true,
        mandateCycleDesc: 'Monthly Rent Mandate (Starts upon move-in)',
        onSuccessCallback: (txn) => {
          showToast(`🎉 Room reserved! ₹1,000 Advance token paid for ${pg.name}.`);
        },
      });
      setIsPaymentModalOpen(true);
    }
  };

  // Handlers: Laundry Order Checkout
  const handlePlaceLaundryOrder = (orderData: Partial<LaundryOrder>) => {
    setPaymentData({
      title: `${orderData.vendorName} - ${
        orderData.weightKg ? `${orderData.weightKg} KG Wash & Press` : 'Itemized Laundry'
      }`,
      amount: orderData.totalAmount || 300,
      serviceType: 'laundry_order',
      onSuccessCallback: (txn) => {
        const newOrder: LaundryOrder = {
          id: `ord-l-${Date.now()}`,
          orderNumber: `CN-LD-${Math.floor(1000 + Math.random() * 9000)}`,
          vendorId: orderData.vendorId || 'laundry-01',
          vendorName: orderData.vendorName || 'Campus Express Laundry',
          serviceType: orderData.serviceType || 'kg_wash_iron',
          weightKg: orderData.weightKg,
          itemizedList: orderData.itemizedList,
          pickupDate: orderData.pickupDate || new Date().toISOString().split('T')[0],
          pickupSlot: orderData.pickupSlot || '07:30 AM - 09:30 AM',
          deliveryDate: orderData.deliveryDate || 'Next Day Evening',
          deliverySlot: orderData.deliverySlot || '06:00 PM - 08:30 PM',
          hostelAddress: orderData.hostelAddress || 'Hostel Room',
          roomNumber: orderData.roomNumber || '101',
          studentName: orderData.studentName || 'Student',
          studentPhone: orderData.studentPhone || '+91 9811000111',
          totalAmount: orderData.totalAmount || 300,
          status: 'placed',
          paymentStatus: 'paid',
          paymentMethod: txn.paymentProvider,
          createdAt: new Date().toISOString(),
          statusTimeline: [
            {
              status: 'placed',
              time: 'Just now',
              completed: true,
              note: `Paid ₹${txn.amount} via ${txn.paymentProvider}`,
            },
            {
              status: 'picked_up',
              time: 'Pending',
              completed: false,
              note: `Agent scheduled for ${orderData.pickupSlot}`,
            },
          ],
        };

        setLaundryOrders([newOrder, ...laundryOrders]);
        syncLaundryOrderToSupabase(newOrder);
        showToast(`🧺 Doorstep pickup booked! Delivery OTP is 8842.`);
        setActiveTab('laundry');
      },
    });
    setIsPaymentModalOpen(true);
  };

  // Handlers: Tiffin Subscription Checkout
  const handleSubscribeTiffin = (plan: TiffinPlan, duration: 'weekly' | 'monthly') => {
    const amount = duration === 'weekly' ? plan.priceWeekly : plan.priceMonthly;
    setPaymentData({
      title: `${plan.name} (${duration === 'weekly' ? '7-Day Plan' : '30-Day Monthly'})`,
      amount,
      serviceType: 'tiffin_sub',
      isRecurringMandate: duration === 'monthly',
      mandateCycleDesc: 'Monthly on 1st with 1-click pause rollover',
      onSuccessCallback: (txn) => {
        const today = new Date();
        const endDate = new Date(today.getTime() + (duration === 'weekly' ? 7 : 30) * 86400000);

        const newSub: TiffinSubscription = {
          id: `sub-t-${Date.now()}`,
          planId: plan.id,
          planName: plan.name,
          vendorName: plan.vendorName,
          duration,
          startDate: today.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          dietary: plan.dietary,
          mealType: plan.includedMeals,
          studentName: 'Aarav Singhal',
          studentPhone: '+91 98110 00111',
          deliveryAddress: 'Hudson Lane PG, Room 204',
          totalPaid: amount,
          pausedDates: [],
          creditAdjustedRs: 0,
          status: 'active',
          recurringUpiMandateId: txn.mandateDetails?.mandateId,
        };

        setTiffinSubscriptions([newSub, ...tiffinSubscriptions]);
        syncTiffinSubscriptionToSupabase(newSub);
        showToast(`🍱 Subscribed to ${plan.name}! Hot meals start tomorrow.`);
        setActiveTab('tiffin');
      },
    });
    setIsPaymentModalOpen(true);
  };

  // Handlers: Toggle Meal Pause on Tiffin
  const handleTogglePauseDate = (subscriptionId: string, dateStr: string) => {
    setTiffinSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subscriptionId) return sub;
        const exists = sub.pausedDates.includes(dateStr);
        const newDates = exists
          ? sub.pausedDates.filter((d) => d !== dateStr)
          : [...sub.pausedDates, dateStr];
        const newCredit = newDates.length * 110; // ₹110 per day credit calculation

        showToast(
          exists
            ? `▶️ Meal resumed for ${dateStr}.`
            : `⏸️ Meal paused for ${dateStr}! ₹110 credited to next month.`
        );

        const updated = {
          ...sub,
          pausedDates: newDates,
          creditAdjustedRs: newCredit,
        };
        syncTiffinSubscriptionToSupabase(updated);
        return updated;
      })
    );
  };

  // Handlers: Open AI Lease Explainer directly from PG
  const handleAnalyzeLease = (leaseText: string, pgName: string) => {
    setLeaseScanText(leaseText);
    setLeaseScanName(pgName);
    setActiveTab('ai_tools');
    showToast(`📜 Loaded lease contract for "${pgName}" into AI Explainer.`);
  };

  const activeOrdersCount = laundryOrders.length + tiffinSubscriptions.length;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-['Plus_Jakarta_Sans',sans-serif] flex flex-col selection:bg-emerald-500/20">
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCampus={selectedCampus}
        setSelectedCampus={setSelectedCampus}
        onOpenAiConcierge={() => setIsAiConciergeOpen(true)}
        activeOrdersCount={activeOrdersCount}
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuthModal}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Floating Global Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm animate-in fade-in slide-in-from-top-2 duration-200 border border-emerald-500/40 ring-1 ring-emerald-500/20 max-w-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Service Provider Active Status Dock */}
      {currentUser && currentUser.role === 'service_provider' && (
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 border-b border-purple-800/40 text-purple-200 px-4 py-2.5 shadow-inner">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-extrabold text-white">
                {currentUser.providerProfile?.businessName}
              </span>
              <span className="text-purple-300 font-mono text-[11px] bg-purple-900/60 px-2 py-0.5 rounded border border-purple-700/50">
                {currentUser.providerProfile?.providerCategory === 'pg_owner'
                  ? '🏢 PG / Hostel Partner'
                  : currentUser.providerProfile?.providerCategory === 'laundry_provider'
                  ? '🧺 Laundry Vendor Partner'
                  : '🍲 Tiffin Meal Partner'}
              </span>
              <span className="text-emerald-400 font-bold hidden md:inline">
                • Aadhaar & PAN KYC Verified
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsProfileModalOpen(true)}
                className="px-2.5 py-1 rounded-lg bg-purple-800/60 hover:bg-purple-700 text-white text-[11px] font-bold transition-colors"
              >
                Manage KYC & Business Info
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 space-y-8">
        {!currentUser ? (
          /* MANDATORY REGISTRATION ACCESS GATE */
          <CampusAccessGate
            selectedCampus={selectedCampus}
            onOpenAuthModal={handleOpenAuthModal}
          />
        ) : (
          <>
            {/* TAB 1: PG ACCOMMODATION & ROOMMATES */}
            {activeTab === 'pg' && (
              <PgFinder
                listings={pgListings}
                selectedCampus={selectedCampus}
                onBookPg={handleBookPg}
                onAnalyzeLease={handleAnalyzeLease}
                onViewReviews={(pg) => setSelectedPgForReviews(pg)}
              />
            )}

            {/* TAB 2: LAUNDRY & DRY CLEAN HUB */}
            {activeTab === 'laundry' && (
              <LaundryHub
                selectedCampus={selectedCampus}
                activeOrders={laundryOrders}
                onPlaceLaundryOrder={handlePlaceLaundryOrder}
              />
            )}

            {/* TAB 3: TIFFIN & MEAL SUBSCRIPTIONS */}
            {activeTab === 'tiffin' && (
              <TiffinHub
                selectedCampus={selectedCampus}
                activeSubscriptions={tiffinSubscriptions}
                onSubscribePlan={handleSubscribeTiffin}
                onTogglePauseDate={handleTogglePauseDate}
                onOpenMealPlanner={() => setIsAiMealPlannerOpen(true)}
              />
            )}

            {/* TAB 4: STUDENT BUDGET CALCULATOR */}
            {activeTab === 'budget' && (
              <BudgetCalculator selectedCampus={selectedCampus} />
            )}

            {/* TAB 5: AI TOOLS & DIGITAL LEASE EXPLAINER */}
            {activeTab === 'ai_tools' && (
              <LeaseExplainer
                initialText={leaseScanText}
                initialName={leaseScanName}
              />
            )}

            {/* TAB 6: ACTIVE BOOKINGS & MY UTILITIES */}
            {activeTab === 'bookings' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Your Active Campus Subscriptions</h2>
                    <p className="text-xs text-slate-500">Live doorstep deliveries, meal schedules & UPI receipts</p>
                  </div>
                  <button
                    onClick={() => setIsMyBookingsOpen(true)}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-xs"
                  >
                    Open Utility Center Drawer →
                  </button>
                </div>

                {/* Quick Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Tiffin Section */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Active Meal Subscription</span>
                    </div>
                    {tiffinSubscriptions.map((sub) => (
                      <div key={sub.id} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="font-bold text-slate-900">{sub.planName}</span>
                          <span className="text-emerald-700 font-bold">₹{sub.creditAdjustedRs} Rollover Credit</span>
                        </div>
                        <p className="text-slate-600">Delivering daily to: {sub.deliveryAddress}</p>
                        <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between">
                          <span className="text-[11px] text-amber-900 font-medium">
                            {sub.pausedDates.length} days paused this month
                          </span>
                          <button
                            onClick={() => setActiveTab('tiffin')}
                            className="text-amber-800 font-bold hover:underline"
                          >
                            Adjust Pause Calendar →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Laundry Section */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse"></span>
                      <span>Live Doorstep Laundry Tracker</span>
                    </div>
                    {laundryOrders.map((ord) => (
                      <div key={ord.id} className="p-4 rounded-xl bg-teal-50/50 border border-teal-200 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="font-bold text-slate-900">{ord.vendorName}</span>
                          <span className="font-mono font-bold text-teal-800 uppercase text-[10px] bg-teal-100 px-2 py-0.5 rounded">
                            {ord.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          {ord.weightKg ? `${ord.weightKg} KG Wash & Steam Press` : 'Itemized Laundry'} • Pickup:{' '}
                          {ord.pickupSlot}
                        </p>
                        <div className="pt-2 border-t border-teal-200/60 flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-800">Delivery OTP: 8842</span>
                          <button
                            onClick={() => setActiveTab('laundry')}
                            className="text-teal-800 font-bold hover:underline"
                          >
                            View 5-Step Stepper →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-12 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-extrabold text-base">CampusNest India</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                    Unified Student Utility Stack
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Zero Brokerage PGs • 24-Hr Doorstep Laundry • Homestyle Tiffins • Digital Lease Explainer
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAiConciergeOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <Bot className="w-4 h-4" />
                <span>Ask Campus AI</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px]">
            <div>
              <span className="font-bold text-white block mb-2">Supported Indian Campuses</span>
              <ul className="space-y-1 text-slate-400">
                {CAMPUSES.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-2">Student Protections</span>
              <ul className="space-y-1 text-slate-400">
                <li>• Aadhaar Verified Landlords</li>
                <li>• Gemini Digital Lease Scanner</li>
                <li>• 1-Click Tiffin Meal Pause</li>
                <li>• NPCI Recurring Autopay</li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-2">Doorstep Services</span>
              <ul className="space-y-1 text-slate-400">
                <li>• KG Wash & Steam Press (₹65/kg)</li>
                <li>• Itemized Blazer / Quilt Dry Cleaning</li>
                <li>• Pure Veg & Jain Satvik Tiffins</li>
                <li>• High-Protein Gym Fuel Kitchen</li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-2">24x7 Student Support</span>
              <p className="text-slate-400 leading-relaxed">
                Emergency helpline for hostelite security or tiffin issues:
              </p>
              <div className="text-emerald-400 font-bold font-mono mt-1">1800-CAMPUS-NEST</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800/60">
            <div className="text-[10px] text-slate-500 text-center sm:text-left">
              CampusNest Platform • Built for Students Across Jaipur, Greater Noida & Buxar Colleges • All rights reserved.
            </div>

            {/* Admin Panel Trigger in the Footer (Right Side) */}
            <button
              type="button"
              onClick={() => setIsAdminPanelOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-amber-300 border border-slate-700/70 hover:border-amber-500/50 text-xs font-semibold transition-all shadow-md active:scale-95 group"
              title="SuperAdmin Portal: View registered students & availed services"
            >
              <div className="w-5 h-5 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-3.5 h-3.5" />
              </div>
              <span className="font-['Outfit'] font-bold text-white group-hover:text-amber-300">
                Admin Panel (Roshan2026)
              </span>
              <span className="text-[9px] bg-amber-500/20 text-amber-300 font-mono px-1.5 py-0.5 rounded border border-amber-500/30">
                SuperAdmin
              </span>
            </button>
          </div>
        </div>
      </footer>

      {/* ALL MODALS & DRAWERS */}
      <AdminPanelModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        registeredUsers={registeredUsersList}
        laundryOrders={laundryOrders}
        tiffinSubscriptions={tiffinSubscriptions}
        paymentTransactions={paymentTransactions}
        pgListings={pgListings}
        onUpdateLaundryStatus={handleUpdateLaundryStatus}
      />
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={paymentData.title}
        amount={paymentData.amount}
        serviceType={paymentData.serviceType}
        isRecurringMandate={paymentData.isRecurringMandate}
        mandateCycleDesc={paymentData.mandateCycleDesc}
        onSuccess={(txn) => {
          setPaymentTransactions([txn, ...paymentTransactions]);
          if (paymentData.onSuccessCallback) {
            paymentData.onSuccessCallback(txn);
          }
        }}
      />

      <AiConciergeModal
        isOpen={isAiConciergeOpen}
        onClose={() => setIsAiConciergeOpen(false)}
        selectedCampus={selectedCampus}
      />

      <AiMealPlannerModal
        isOpen={isAiMealPlannerOpen}
        onClose={() => setIsAiMealPlannerOpen(false)}
        selectedCampus={selectedCampus}
      />

      <ReviewModal
        isOpen={!!selectedPgForReviews}
        onClose={() => setSelectedPgForReviews(null)}
        pg={selectedPgForReviews}
      />

      <MyBookingsDrawer
        isOpen={isMyBookingsOpen}
        onClose={() => setIsMyBookingsOpen(false)}
        laundryOrders={laundryOrders}
        tiffinSubscriptions={tiffinSubscriptions}
        paymentTransactions={paymentTransactions}
        onTogglePauseDate={handleTogglePauseDate}
      />

      {/* Student & Service Provider Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        isMandatoryGate={!currentUser}
        initialMode={authModalMode}
        initialRole={authModalRole}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* User Profile & KYC Verification Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={currentUser}
        onLogout={handleLogout}
      />
    </div>
  );
}
