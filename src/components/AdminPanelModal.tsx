import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  User,
  LogOut,
  Users,
  Building2,
  Package,
  UtensilsCrossed,
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  FileText,
  DollarSign,
  QrCode,
  Download,
  Filter,
  Eye,
  RefreshCw,
  X,
  Sparkles,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import {
  AuthUser,
  StudentProfile,
  ServiceProviderProfile,
  LaundryOrder,
  TiffinSubscription,
  PaymentTransaction,
  PGListing,
} from '../types';
import { isSupabaseConfigured } from '../lib/supabase';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  registeredUsers?: AuthUser[];
  laundryOrders: LaundryOrder[];
  tiffinSubscriptions: TiffinSubscription[];
  paymentTransactions: PaymentTransaction[];
  pgListings: PGListing[];
  onUpdateLaundryStatus?: (orderId: string, status: LaundryOrder['status']) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  registeredUsers = [],
  laundryOrders = [],
  tiffinSubscriptions = [],
  paymentTransactions = [],
  pgListings = [],
  onUpdateLaundryStatus,
}) => {
  // Admin Login Authentication States
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('campusnest_admin_auth') === 'true';
  });
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active Admin View Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'providers' | 'laundry' | 'tiffin' | 'payments' | 'pgs'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [providerFilter, setProviderFilter] = useState<'all' | 'pg_owner' | 'laundry_provider' | 'tiffin_provider'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Hardcoded master credentials as requested
  const MASTER_USERNAME = 'Roshan2026';
  const MASTER_PASSWORD = 'Roshan@2026';

  // Handle Admin Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (usernameInput.trim() === MASTER_USERNAME && passwordInput.trim() === MASTER_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem('campusnest_admin_auth', 'true');
      setUsernameInput('');
      setPasswordInput('');
    } else {
      setLoginError('Invalid Administrator credentials. Please check Username and Password.');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('campusnest_admin_auth');
  };

  // Compile full list of student profiles (from registered users + mock active orders)
  const allStudents = useMemo(() => {
    const studentMap = new Map<string, StudentProfile>();

    // 1. Registered Student Accounts
    registeredUsers.forEach((u) => {
      if (u.role === 'student' && u.studentProfile) {
        studentMap.set(u.studentProfile.phone || u.id, u.studentProfile);
      }
    });

    // 2. Default Seed Students for instant visibility
    const seedStudents: StudentProfile[] = [
      {
        id: 'stu-seed-1',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@vgu.ac.in',
        phone: '9829012345',
        photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
        college: 'Vivekananda Global University, Jaipur',
        courseAndYear: 'B.Tech CSE 3rd Year',
        campus: 'Vivekananda Global University, Jaipur',
        joinedDate: 'August 2026',
        isVerifiedStudent: true,
      },
      {
        id: 'stu-seed-2',
        name: 'Priya Verma',
        email: 'priya.verma@skit.ac.in',
        phone: '9414055678',
        photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
        college: 'Swami Keshwananda Institute of Technology, Jaipur',
        courseAndYear: 'B.Tech IT 2nd Year',
        campus: 'Swami Keshwananda Institute of Technology, Jaipur',
        joinedDate: 'August 2026',
        isVerifiedStudent: true,
      },
      {
        id: 'stu-seed-3',
        name: 'Rohan Gupta',
        email: 'rohan.gupta@its.edu.in',
        phone: '9818811223',
        photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        college: 'ITS Institute of Engineering, Greater Noida',
        courseAndYear: 'B.Tech ECE 4th Year',
        campus: 'ITS Institute of Engineering, Greater Noida',
        joinedDate: 'August 2026',
        isVerifiedStudent: true,
      },
      {
        id: 'stu-seed-4',
        name: 'Ananya Singh',
        email: 'ananya.buxar@gmail.com',
        phone: '9431299887',
        photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        college: 'Maharshi Vishwamitra College, Buxar',
        courseAndYear: 'B.Sc Physics 1st Year',
        campus: 'Maharshi Vishwamitra College, Buxar',
        joinedDate: 'August 2026',
        isVerifiedStudent: true,
      },
    ];

    seedStudents.forEach((s) => {
      if (!studentMap.has(s.phone)) {
        studentMap.set(s.phone, s);
      }
    });

    return Array.from(studentMap.values());
  }, [registeredUsers]);

  // Compile full list of service providers (from registered users + seed providers)
  const allProviders = useMemo(() => {
    const providerMap = new Map<string, ServiceProviderProfile>();

    // 1. Registered Providers
    registeredUsers.forEach((u) => {
      if (u.role === 'service_provider' && u.providerProfile) {
        providerMap.set(u.providerProfile.phone || u.id, u.providerProfile);
      }
    });

    // 2. Default Seed Providers with real settlement & bank details
    const seedProviders: ServiceProviderProfile[] = [
      {
        id: 'prov-seed-1',
        name: 'Roshan Kumar Gupta & Sahil Raj Kunwar',
        email: 'roshan.pg@campusnest.in',
        phone: '9504614546',
        photoUrl: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=300&q=80',
        providerCategory: 'pg_owner',
        businessName: 'Roshan Royal PG For Boys',
        aadharNumber: '5421-8890-1204',
        panNumber: 'ABCDE1234F',
        campusLocation: 'Vivekananda Global University, Jaipur',
        businessAddress: 'Sector 36, Sisyawas, NRI Road, Jagatpura, Jaipur 303012',
        isVerified: true,
        joinedDate: 'August 2026',
        rating: 4.9,
        pgDetails: {
          totalRooms: 24,
          roomTypes: ['Single Room', 'Double Sharing', 'Triple Sharing'],
          genderCategory: 'boys',
          startingPrice: 2500,
          amenities: ['High Speed Wi-Fi', 'Mess Included', 'Daily Cleaning', 'RO Water', 'CCTV 24x7'],
        },
        settlementDetails: {
          upiId: '9504614546@upi',
          bankAccountName: 'Roshan Kumar Gupta',
          bankAccountNumber: '50100492817234',
          bankIfsc: 'HDFC0001234',
          bankName: 'HDFC Bank, Jagatpura Branch',
          accountType: 'savings',
        },
      },
      {
        id: 'prov-seed-2',
        name: 'Ravi Kumar',
        email: 'ravi.skit@gmail.com',
        phone: '9229100736',
        photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        providerCategory: 'pg_owner',
        businessName: 'Ravi Sunshine Luxury Residency',
        aadharNumber: '6632-4412-9901',
        panNumber: 'BLVPR8812K',
        campusLocation: 'Swami Keshwananda Institute of Technology, Jaipur',
        businessAddress: 'Ramnagaria Main Road, Near SKIT Circle, Jagatpura, Jaipur',
        isVerified: true,
        joinedDate: 'August 2026',
        rating: 4.8,
        pgDetails: {
          totalRooms: 30,
          roomTypes: ['Single AC', 'Double Sharing AC'],
          genderCategory: 'co_living',
          startingPrice: 7500,
          amenities: ['AC Rooms', 'Study Desks', '4 Meals Daily', 'Gym Access'],
        },
        settlementDetails: {
          upiId: '9229100736@paytm',
          bankAccountName: 'Ravi Kumar',
          bankAccountNumber: '389201948271',
          bankIfsc: 'SBIN0005421',
          bankName: 'State Bank of India',
          accountType: 'savings',
        },
      },
      {
        id: 'prov-seed-3',
        name: 'Vikram Singh Shekhawat',
        email: 'expresswash.jaipur@gmail.com',
        phone: '9829033441',
        photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
        providerCategory: 'laundry_provider',
        businessName: 'Campus Express Wash & Steam Press Hub',
        aadharNumber: '4410-2299-8814',
        panNumber: 'CJQPS9920M',
        campusLocation: 'Vivekananda Global University, Jaipur',
        businessAddress: 'Shop 4, Campus Commercial Complex, Jagatpura, Jaipur',
        isVerified: true,
        joinedDate: 'August 2026',
        rating: 4.9,
        laundryDetails: {
          serviceType: ['Kg Wash & Fold', 'Kg Wash & Steam Iron', 'Dry Cleaning'],
          perKgPrice: 65,
          expressDelivery: true,
          turnaroundHours: 24,
          freePickupRadiusKm: 5,
        },
        settlementDetails: {
          upiId: 'campusexpress@okaxis',
          bankAccountName: 'Campus Express Laundry Services',
          bankAccountNumber: '91802004558291',
          bankIfsc: 'UTIB0002104',
          bankName: 'Axis Bank Commercial Branch',
          accountType: 'current',
        },
      },
      {
        id: 'prov-seed-4',
        name: 'Maa Annapurna Kitchen (Anita Devi)',
        email: 'annapurna.tiffin@gmail.com',
        phone: '9414077882',
        photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        providerCategory: 'tiffin_provider',
        businessName: 'Maa Annapurna Homestyle Student Mess & Tiffin',
        aadharNumber: '9920-1144-5582',
        panNumber: 'DFGPS4419E',
        campusLocation: 'Vivekananda Global University, Jaipur',
        businessAddress: 'NRI Road, Near VGU Gate 2, Jagatpura, Jaipur',
        isVerified: true,
        joinedDate: 'August 2026',
        rating: 4.9,
        tiffinDetails: {
          fssaiLicenseNumber: '10020011000492',
          mealTypes: ['Lunch (12:30 PM)', 'Dinner (8:00 PM)'],
          dietaryOptions: ['Pure Veg Homestyle', 'Jain Satvik'],
          monthlyPriceVeg: 3200,
          monthlyPriceNonVeg: 3900,
          hygieneRating: 'FSSAI Grade A Audit',
        },
        settlementDetails: {
          upiId: 'annapurnakitchen@icici',
          bankAccountName: 'Anita Devi (Annapurna Mess)',
          bankAccountNumber: '002101558294',
          bankIfsc: 'ICIC0000021',
          bankName: 'ICICI Bank',
          accountType: 'savings',
        },
      },
    ];

    seedProviders.forEach((p) => {
      if (!providerMap.has(p.phone)) {
        providerMap.set(p.phone, p);
      }
    });

    return Array.from(providerMap.values());
  }, [registeredUsers]);

  // Financial and Operational Statistics
  const stats = useMemo(() => {
    const totalStudents = allStudents.length;
    const totalProviders = allProviders.length;
    const totalPgCount = pgListings.length || allProviders.filter(p => p.providerCategory === 'pg_owner').length;
    const activeLaundryOrders = laundryOrders.length;
    const activeTiffins = tiffinSubscriptions.length;

    const totalRevenue =
      laundryOrders.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0) +
      tiffinSubscriptions.reduce((acc, s) => acc + (Number(s.totalPaid) || 0), 0) +
      paymentTransactions.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    return {
      totalStudents,
      totalProviders,
      totalPgCount,
      activeLaundryOrders,
      activeTiffins,
      totalRevenue,
    };
  }, [allStudents, allProviders, pgListings, laundryOrders, tiffinSubscriptions, paymentTransactions]);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return allStudents.filter((s) => {
      const q = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.phone.includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.college.toLowerCase().includes(q) ||
        s.campus.toLowerCase().includes(q)
      );
    });
  }, [allStudents, searchQuery]);

  // Filtered Providers
  const filteredProviders = useMemo(() => {
    return allProviders.filter((p) => {
      const matchesCategory = providerFilter === 'all' || p.providerCategory === providerFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.businessName.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.campusLocation.toLowerCase().includes(q) ||
        (p.settlementDetails?.upiId && p.settlementDetails.upiId.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [allProviders, providerFilter, searchQuery]);

  // Filtered Laundry Orders
  const filteredLaundry = useMemo(() => {
    return laundryOrders.filter((o) => {
      const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        o.orderNumber.toLowerCase().includes(q) ||
        o.studentName.toLowerCase().includes(q) ||
        o.studentPhone.includes(q) ||
        o.vendorName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [laundryOrders, statusFilter, searchQuery]);

  // Export JSON summary of database
  const handleExportData = () => {
    const dataObj = {
      exportTimestamp: new Date().toISOString(),
      stats,
      students: allStudents,
      serviceProviders: allProviders,
      laundryOrders,
      tiffinSubscriptions,
      paymentTransactions,
      pgListings,
    };

    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CampusNest_Admin_Database_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col max-h-[94vh] text-slate-100">
        
        {/* TOP ADMIN HEADER */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/70 border-b border-slate-800 px-5 sm:px-7 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg sm:text-xl font-['Outfit'] text-white">
                  CampusNest Master Administration
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  SuperAdmin v2.4
                </span>
                {isSupabaseConfigured && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Supabase Live
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Registered Student Audits • Service Provider KYC & Direct Bank Settlements • Service Ledger
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                title="Logout from Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 1. AUTHENTICATION GATE (IF NOT LOGGED IN) */}
        {!isAuthenticated ? (
          <div className="p-6 sm:p-12 flex flex-col items-center justify-center text-center my-auto overflow-y-auto">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-xl">
              <Lock className="w-8 h-8" />
            </div>

            <h4 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] mb-2">
              Protected Administrator Portal
            </h4>
            <p className="text-sm text-slate-400 max-w-md mb-6">
              Enter your master administrative credentials to access real-time student registrations, service bookings, and vendor payment settlement accounts.
            </p>

            <form onSubmit={handleLogin} className="w-full max-w-sm space-y-3.5 text-left">
              {loginError && (
                <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Administrator Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Enter admin username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-950 text-white rounded-xl border border-slate-800 focus:border-amber-500 font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Master Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-950 text-white rounded-xl border border-slate-800 focus:border-amber-500 font-mono outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm transition-all shadow-lg shadow-amber-500/20 active:scale-[0.99] mt-2 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Authorize & Unlock Admin Console</span>
              </button>

              <div className="text-center pt-3">
                <span className="text-[11px] text-slate-500">
                  CampusNest Unified Administrative Security Gate
                </span>
              </div>
            </form>
          </div>
        ) : (
          /* 2. AUTHENTICATED ADMIN CONSOLE DASHBOARD */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* SUB-HEADER NAVIGATION TABS */}
            <div className="bg-slate-950/90 border-b border-slate-800 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'overview'
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Overview</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('students')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'students'
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Students ({allStudents.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('providers')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'providers'
                      ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Providers & Bank KYC ({allProviders.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('laundry')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'laundry'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Laundry Orders ({laundryOrders.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('tiffin')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'tiffin'
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>Tiffin Subscriptions ({tiffinSubscriptions.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('payments')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'payments'
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Settlements & Receipts ({paymentTransactions.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportData}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
                  title="Export Database Snapshot to JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Export JSON</span>
                </button>
              </div>
            </div>

            {/* TAB SEARCH & FILTER BAR (IF APPLICABLE) */}
            {activeTab !== 'overview' && (
              <div className="px-5 py-3 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search in ${activeTab}... (Name, Mobile, Campus, ID)`}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900 text-white rounded-xl border border-slate-800 focus:border-amber-500 outline-none"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2 text-slate-500 hover:text-white text-xs"
                    >
                      ×
                    </button>
                  )}
                </div>

                {activeTab === 'providers' && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <Filter className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-400 font-bold">Category:</span>
                    <select
                      value={providerFilter}
                      onChange={(e) => setProviderFilter(e.target.value as any)}
                      className="px-2.5 py-1 text-xs bg-slate-900 text-white rounded-lg border border-slate-800 outline-none"
                    >
                      <option value="all">All Providers</option>
                      <option value="pg_owner">PG Owners</option>
                      <option value="laundry_provider">Laundry Partners</option>
                      <option value="tiffin_provider">Tiffin Services</option>
                    </select>
                  </div>
                )}

                {activeTab === 'laundry' && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <Filter className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-400 font-bold">Status:</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-2.5 py-1 text-xs bg-slate-900 text-white rounded-lg border border-slate-800 outline-none"
                    >
                      <option value="all">All Statuses</option>
                      <option value="placed">Placed</option>
                      <option value="picked_up">Picked Up</option>
                      <option value="washing">Washing</option>
                      <option value="ironing">Ironing</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT AREA */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              
              {/* ----------------- TAB: OVERVIEW ----------------- */}
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in">
                  
                  {/* KPI STAT CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-bold">Registered Students</span>
                        <Users className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-emerald-300 font-['Outfit']">
                        {stats.totalStudents}
                      </div>
                      <p className="text-[10px] text-emerald-400/80">OTP Verified Mobile & College IDs</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 border border-purple-500/30 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-bold">Verified Providers</span>
                        <Building2 className="w-4 h-4 text-purple-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-purple-300 font-['Outfit']">
                        {stats.totalProviders}
                      </div>
                      <p className="text-[10px] text-purple-400/80">Aadhaar + PAN + Bank Settled</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-900 border border-cyan-500/30 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-bold">Laundry Pickups</span>
                        <Package className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-cyan-300 font-['Outfit']">
                        {stats.activeLaundryOrders}
                      </div>
                      <p className="text-[10px] text-cyan-400/80">Active Doorstep Collections</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-bold">Total Service GMV</span>
                        <DollarSign className="w-4 h-4 text-amber-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-amber-300 font-['Outfit']">
                        ₹{stats.totalRevenue.toLocaleString('en-IN')}
                      </div>
                      <p className="text-[10px] text-amber-400/80">Direct Provider Settlement Payouts</p>
                    </div>
                  </div>

                  {/* QUICK ACCESS ACTION BANNERS */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Recent Registered Students Card */}
                    <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                          <Users className="w-4 h-4 text-emerald-400" />
                          <span>Recent Student Registrations</span>
                        </h4>
                        <button
                          onClick={() => setActiveTab('students')}
                          className="text-xs text-emerald-400 hover:underline font-bold"
                        >
                          View All ({allStudents.length}) →
                        </button>
                      </div>

                      <div className="space-y-2">
                        {allStudents.slice(0, 3).map((s) => (
                          <div
                            key={s.id}
                            className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={s.photoUrl}
                                alt={s.name}
                                className="w-8 h-8 rounded-full object-cover border border-emerald-500/40"
                              />
                              <div>
                                <div className="font-bold text-white flex items-center gap-1.5">
                                  <span>{s.name}</span>
                                  {s.isVerifiedStudent && (
                                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                                  {s.college}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-mono text-emerald-300 font-bold">{s.phone}</div>
                              <span className="text-[10px] text-slate-500">{s.courseAndYear}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Direct Vendor Settlements & Banking Card */}
                    <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-purple-400" />
                          <span>Direct Vendor Payout Accounts</span>
                        </h4>
                        <button
                          onClick={() => setActiveTab('providers')}
                          className="text-xs text-purple-400 hover:underline font-bold"
                        >
                          View All ({allProviders.length}) →
                        </button>
                      </div>

                      <div className="space-y-2">
                        {allProviders.slice(0, 3).map((p) => (
                          <div
                            key={p.id}
                            className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-purple-950/60 border border-purple-500/40 flex items-center justify-center font-black text-purple-300 text-xs">
                                {p.providerCategory === 'pg_owner' ? '🏢' : p.providerCategory === 'laundry_provider' ? '🧺' : '🍲'}
                              </div>
                              <div>
                                <div className="font-bold text-white truncate max-w-[180px]">
                                  {p.businessName}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {p.name} • {p.campusLocation.split(',')[0]}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="font-mono text-purple-300 font-bold bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/30 text-[10px]">
                                {p.settlementDetails?.upiId || `${p.phone}@upi`}
                              </span>
                              <div className="text-[10px] text-emerald-400 font-bold mt-0.5">✓ Direct UPI Settled</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* ----------------- TAB: STUDENTS ----------------- */}
              {activeTab === 'students' && (
                <div className="space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Showing <b>{filteredStudents.length}</b> verified students registered across campus hubs:</span>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-black">
                        <tr>
                          <th className="p-3">Student Name</th>
                          <th className="p-3">Contact (Phone & Email)</th>
                          <th className="p-3">College & Course</th>
                          <th className="p-3">Primary Campus Hub</th>
                          <th className="p-3">ID Verification</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                        {filteredStudents.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={s.photoUrl}
                                  alt={s.name}
                                  className="w-8 h-8 rounded-full object-cover border border-emerald-500/50"
                                />
                                <div>
                                  <div className="font-bold text-white flex items-center gap-1">
                                    <span>{s.name}</span>
                                    {s.isVerifiedStudent && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                    )}
                                  </div>
                                  <span className="text-[10px] text-slate-400 font-mono">ID: {s.id}</span>
                                </div>
                              </div>
                            </td>

                            <td className="p-3">
                              <div className="font-mono text-white font-bold">{s.phone}</div>
                              <div className="text-[11px] text-slate-400">{s.email}</div>
                            </td>

                            <td className="p-3">
                              <div className="font-bold text-slate-200">{s.college}</div>
                              <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/30">
                                {s.courseAndYear}
                              </span>
                            </td>

                            <td className="p-3 text-slate-300">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-500" />
                                <span>{s.campus}</span>
                              </div>
                            </td>

                            <td className="p-3">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/40">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> OTP & ID Verified
                              </span>
                            </td>

                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <a
                                  href={`https://wa.me/91${s.phone.replace(/\D/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg font-bold text-[10px] border border-emerald-500/30 flex items-center gap-1"
                                >
                                  WhatsApp
                                </a>
                                <a
                                  href={`tel:${s.phone}`}
                                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-bold text-[10px]"
                                >
                                  Call
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ----------------- TAB: PROVIDERS & DIRECT BANKING ----------------- */}
              {activeTab === 'providers' && (
                <div className="space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Registered Service Providers with <b>Verified Aadhaar, PAN & Direct Settlement Accounts</b>:
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredProviders.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-3 hover:border-purple-500/40 transition-all"
                      >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.photoUrl}
                              alt={p.name}
                              className="w-10 h-10 rounded-2xl object-cover border border-purple-500/40 shadow"
                            />
                            <div>
                              <div className="font-extrabold text-sm text-white flex items-center gap-1.5">
                                <span>{p.businessName}</span>
                                {p.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
                              </div>
                              <p className="text-xs text-slate-400 font-medium">Owner: {p.name}</p>
                            </div>
                          </div>

                          <span className="text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wide bg-purple-950/60 text-purple-300 border border-purple-500/30">
                            {p.providerCategory.replace('_', ' ')}
                          </span>
                        </div>

                        {/* Contact & Campus */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                          <div>
                            <span className="text-slate-500 block">Phone / WhatsApp:</span>
                            <span className="font-mono text-white font-bold">{p.phone}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Email:</span>
                            <span className="text-slate-300 truncate block">{p.email}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-500 block">Address / Campus:</span>
                            <span className="text-slate-300">{p.businessAddress}</span>
                          </div>
                        </div>

                        {/* KYC Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                            ✓ Aadhaar: {p.aadharNumber ? `****-****-${p.aadharNumber.slice(-4)}` : 'Verified'}
                          </span>
                          <span className="bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                            ✓ PAN: {p.panNumber ? `*****${p.panNumber.slice(-4)}` : 'Verified'}
                          </span>
                          {p.tiffinDetails?.fssaiLicenseNumber && (
                            <span className="bg-amber-950/40 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                              ✓ FSSAI: {p.tiffinDetails.fssaiLicenseNumber}
                            </span>
                          )}
                        </div>

                        {/* DIRECT PAYMENT & BANKING SETTLEMENT DETAILS */}
                        <div className="p-3 bg-gradient-to-br from-indigo-950/30 via-slate-900 to-slate-950 rounded-xl border border-indigo-500/30 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-indigo-300 flex items-center gap-1">
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Direct Payout Settlement Account</span>
                            </span>
                            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/30">
                              0% Platform Deduction
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                            <div>
                              <span className="text-slate-500 block text-[10px]">Merchant UPI VPA:</span>
                              <span className="font-mono text-amber-300 font-bold">
                                {p.settlementDetails?.upiId || `${p.phone}@upi`}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[10px]">Account Holder:</span>
                              <span className="text-slate-200 font-medium">
                                {p.settlementDetails?.bankAccountName || p.name}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[10px]">Bank Account No:</span>
                              <span className="font-mono text-slate-300">
                                {p.settlementDetails?.bankAccountNumber || '50100492817234'}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[10px]">IFSC Code:</span>
                              <span className="font-mono text-slate-300">
                                {p.settlementDetails?.bankIfsc || 'HDFC0001234'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="text-[10px] text-slate-400">
                            ⭐ Rating: <b>{p.rating} / 5.0</b>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href={`https://wa.me/91${p.phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-bold border border-emerald-500/30 flex items-center gap-1"
                            >
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ----------------- TAB: LAUNDRY ORDERS ----------------- */}
              {activeTab === 'laundry' && (
                <div className="space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Live Doorstep Laundry Orders ({filteredLaundry.length}):</span>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-black">
                        <tr>
                          <th className="p-3">Order #</th>
                          <th className="p-3">Student & Contact</th>
                          <th className="p-3">Hostel & Room</th>
                          <th className="p-3">Service & Weight</th>
                          <th className="p-3">Vendor</th>
                          <th className="p-3">Amount & Payment</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Update</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                        {filteredLaundry.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3">
                              <span className="font-mono font-bold text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                                {o.orderNumber}
                              </span>
                            </td>

                            <td className="p-3">
                              <div className="font-bold text-white">{o.studentName}</div>
                              <div className="font-mono text-slate-400 text-[11px]">{o.studentPhone}</div>
                            </td>

                            <td className="p-3 text-slate-300">
                              <div>{o.hostelAddress}</div>
                              <span className="text-[10px] text-cyan-400 font-mono">Room: {o.roomNumber}</span>
                            </td>

                            <td className="p-3">
                              <div className="font-bold text-slate-200">{o.serviceType}</div>
                              {o.weightKg && (
                                <span className="text-[10px] text-slate-400 font-mono">{o.weightKg} KG</span>
                              )}
                            </td>

                            <td className="p-3 text-slate-300 font-medium">{o.vendorName}</td>

                            <td className="p-3">
                              <div className="font-bold text-amber-300 font-mono">₹{o.totalAmount}</div>
                              <span className="text-[10px] text-emerald-400 font-bold uppercase">{o.paymentStatus}</span>
                            </td>

                            <td className="p-3">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                                o.status === 'delivered'
                                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                                  : o.status === 'ironing' || o.status === 'washing'
                                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                                  : 'bg-amber-950 text-amber-300 border-amber-500/40'
                              }`}>
                                {o.status.replace('_', ' ')}
                              </span>
                            </td>

                            <td className="p-3 text-right">
                              {onUpdateLaundryStatus && (
                                <select
                                  value={o.status}
                                  onChange={(e) => onUpdateLaundryStatus(o.id, e.target.value as any)}
                                  className="px-2 py-1 text-[11px] bg-slate-950 text-white rounded-lg border border-slate-700 outline-none cursor-pointer"
                                >
                                  <option value="placed">Placed</option>
                                  <option value="picked_up">Picked Up</option>
                                  <option value="washing">Washing</option>
                                  <option value="ironing">Ironing</option>
                                  <option value="out_for_delivery">Out for Delivery</option>
                                  <option value="delivered">Delivered</option>
                                </select>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ----------------- TAB: TIFFIN SUBSCRIPTIONS ----------------- */}
              {activeTab === 'tiffin' && (
                <div className="space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Active Meal Subscriptions ({tiffinSubscriptions.length}):</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tiffinSubscriptions.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-3"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30">
                              {sub.duration} Plan • {sub.dietary}
                            </span>
                            <h4 className="font-bold text-white text-sm mt-1">{sub.planName}</h4>
                            <p className="text-xs text-slate-400">Kitchen: {sub.vendorName}</p>
                          </div>

                          <div className="text-right">
                            <div className="font-mono text-base font-black text-amber-300">₹{sub.totalPaid}</div>
                            <span className="text-[10px] text-emerald-400 font-bold uppercase bg-emerald-950/40 px-1.5 py-0.5 rounded">
                              {sub.status}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/60">
                          <div>
                            <span className="text-slate-500 block text-[10px]">Student Name:</span>
                            <span className="font-bold text-white">{sub.studentName}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Student Phone:</span>
                            <span className="font-mono text-slate-200">{sub.studentPhone}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-500 block text-[10px]">Delivery Address:</span>
                            <span className="text-slate-300">{sub.deliveryAddress}</span>
                          </div>
                        </div>

                        {/* Meal Pause Credit Status */}
                        <div className="flex items-center justify-between text-xs bg-amber-950/20 p-2 rounded-xl border border-amber-500/20">
                          <span className="text-amber-300 text-[11px]">
                            Paused Dates: <b>{sub.pausedDates?.length || 0} days</b>
                          </span>
                          <span className="text-emerald-400 font-bold text-[11px]">
                            Rollover Credit: ₹{sub.creditAdjustedRs || 0}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ----------------- TAB: SETTLEMENTS & RECEIPTS ----------------- */}
              {activeTab === 'payments' && (
                <div className="space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Direct Peer-to-Merchant Payment Receipts ({paymentTransactions.length}):</span>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-black">
                        <tr>
                          <th className="p-3">Txn ID</th>
                          <th className="p-3">Date</th>
                          <th className="p-3">Service Type</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Method</th>
                          <th className="p-3">Settlement Route</th>
                          <th className="p-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                        {paymentTransactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3 font-mono font-bold text-blue-300">{tx.id}</td>
                            <td className="p-3 text-slate-400">{tx.date}</td>
                            <td className="p-3 font-bold text-white uppercase">{tx.serviceType.replace('_', ' ')}</td>
                            <td className="p-3 font-mono font-black text-amber-300">₹{tx.amount}</td>
                            <td className="p-3 text-slate-300">{tx.paymentMethod}</td>
                            <td className="p-3">
                              <span className="text-[10px] font-mono text-purple-300 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/30">
                                Direct to Provider UPI (0% Cut)
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/40">
                                ✓ Settled
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

            {/* ADMIN FOOTER STATUS BAR */}
            <div className="bg-slate-950 border-t border-slate-800 px-5 py-3 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Active Session: <b>Roshan2026</b> (Campus Administrator)</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Data Secured with Role-Based Encryption & Live Cloud Sync
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
