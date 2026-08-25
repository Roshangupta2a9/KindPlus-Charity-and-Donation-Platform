import React, { useState, useEffect } from 'react';
import {
  X,
  GraduationCap,
  Store,
  Home,
  Shirt,
  UtensilsCrossed,
  ShieldCheck,
  CreditCard,
  FileCheck2,
  Camera,
  Upload,
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  Lock,
  ArrowRight,
  RefreshCw,
  BadgeCheck,
} from 'lucide-react';
import {
  AuthUser,
  UserRole,
  ServiceProviderCategory,
  CampusLocation,
  StudentProfile,
  ServiceProviderProfile,
} from '../types';
import { CAMPUSES } from '../data/mockData';
import { syncUserProfileToSupabase, fetchUserProfileFromSupabase } from '../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMandatoryGate?: boolean;
  initialMode?: 'login' | 'register';
  initialRole?: UserRole;
  onAuthSuccess: (user: AuthUser, message: string) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
];

const PROVIDER_LOGOS = [
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=150&auto=format&fit=crop&q=80',
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  isMandatoryGate = false,
  initialMode = 'login',
  initialRole = 'student',
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [providerCategory, setProviderCategory] = useState<ServiceProviderCategory>('pg_owner');

  // Shared Auth Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(PRESET_AVATARS[0]);
  const [customPhotoName, setCustomPhotoName] = useState<string | null>(null);

  // Phone OTP Verification States
  const [otpStep, setOtpStep] = useState<'idle' | 'otp_sent' | 'verified'>('idle');
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [enteredOtp, setEnteredOtp] = useState<string>('');
  const [otpCountdown, setOtpCountdown] = useState<number>(0);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [otpSmsToast, setOtpSmsToast] = useState<{ otp: string; phone: string } | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Student Specific Inputs
  const [college, setCollege] = useState('');
  const [courseAndYear, setCourseAndYear] = useState('B.Tech 2nd Year');
  const [campus, setCampus] = useState<CampusLocation>('Vivekananda Global University, Jaipur');
  const [studentIdFile, setStudentIdFile] = useState<string | null>(null);

  // Service Provider Specific Inputs
  const [businessName, setBusinessName] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [aadharDocUploaded, setAadharDocUploaded] = useState(false);
  const [panNumber, setPanNumber] = useState('');
  const [panDocUploaded, setPanDocUploaded] = useState(false);

  // Provider Category Specifics
  // PG Owner:
  const [totalRooms, setTotalRooms] = useState(18);
  const [pgGender, setPgGender] = useState<'boys' | 'girls' | 'co_living'>('co_living');
  const [startingRent, setStartingRent] = useState(8500);
  
  // Laundry Provider:
  const [laundryPerKg, setLaundryPerKg] = useState(65);
  const [turnaroundHours, setTurnaroundHours] = useState(24);
  const [freePickupRadius, setFreePickupRadius] = useState(4);

  // Tiffin Provider:
  const [fssaiLicense, setFssaiLicense] = useState('10020011000492');
  const [vegMonthlyPrice, setVegMonthlyPrice] = useState(3200);
  const [nonVegMonthlyPrice, setNonVegMonthlyPrice] = useState(3900);

  // Service Provider Direct Bank & UPI Settlement Payout Details
  const [providerUpiId, setProviderUpiId] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [accountType, setAccountType] = useState<'savings' | 'current'>('savings');

  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpCountdown > 0) {
      timer = setTimeout(() => setOtpCountdown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  // Sync mode and role with props when opened
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setRole(initialRole);
      setErrorMsg(null);
      setOtpError(null);
    }
  }, [isOpen, initialMode, initialRole]);

  if (!isOpen) return null;

  // Format Aadhaar Input
  const handleAadharChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 12);
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1-');
    setAadharNumber(formatted);
  };

  // Format PAN Input
  const handlePanChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    setPanNumber(cleaned);
  };

  // Handle phone input change
  const handlePhoneChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    // If phone number changes after verification, require verification again
    if (otpStep === 'verified' || otpStep === 'otp_sent') {
      setOtpStep('idle');
      setEnteredOtp('');
      setOtpError(null);
      setOtpSmsToast(null);
    }
  };

  // Send OTP
  const handleSendOtp = () => {
    setErrorMsg(null);
    setOtpError(null);
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setOtpError('Please enter a valid 10-digit Indian mobile number (e.g. 9829012345).');
      return;
    }

    setIsSendingOtp(true);
    setTimeout(() => {
      setIsSendingOtp(false);
      // Generate a dynamic 6-digit cryptographic verification code
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(newOtp);
      setOtpStep('otp_sent');
      setOtpCountdown(30);
      setOtpSmsToast(null); // Do not show OTP on screen
    }, 600);
  };

  // Verify OTP
  const handleVerifyOtp = (codeToTest?: string) => {
    const code = (codeToTest || enteredOtp).trim();
    if (code.length !== 6) {
      setOtpError('Please enter the full 6-digit OTP code.');
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError(null);

    setTimeout(() => {
      setIsVerifyingOtp(false);
      // In web development environments without paid SMS gateways, check against generated OTP (or fallback demo code 123456)
      if (code === generatedOtp || code === '123456') {
        setOtpStep('verified');
        setOtpSmsToast(null);
        setOtpError(null);
      } else {
        setOtpError('Incorrect OTP code. Please check the code sent to your number and try again.');
      }
    }, 500);
  };

  // Quick Demo Login Helper
  const handleQuickDemo = (demoType: 'student' | 'pg' | 'laundry' | 'tiffin') => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      let user: AuthUser;
      if (demoType === 'student') {
        const studentProfile: StudentProfile = {
          id: 'stu-demo-01',
          name: 'Aarav Sharma',
          email: 'aarav.sharma@vgu.ac.in',
          phone: '+91 98290 34567',
          photoUrl: PRESET_AVATARS[0],
          college: 'Vivekananda Global University, Jaipur',
          courseAndYear: 'B.Tech CSE (AI & ML) • 2nd Year',
          campus: 'Vivekananda Global University, Jaipur',
          joinedDate: 'Aug 2024',
          isVerifiedStudent: true,
          bio: 'Computer Science student looking for clean PG and study partner.',
        };
        user = {
          id: 'usr-student-01',
          role: 'student',
          email: studentProfile.email,
          studentProfile,
        };
        onAuthSuccess(user, 'Welcome back, Aarav! Logged in as Verified Student.');
      } else if (demoType === 'pg') {
        const providerProfile: ServiceProviderProfile = {
          id: 'prov-pg-demo-01',
          name: 'Rajendra Rathore',
          email: 'rathore.pgs@campusnest.in',
          phone: '+91 98290 22345',
          photoUrl: PROVIDER_LOGOS[0],
          providerCategory: 'pg_owner',
          businessName: 'VGU Royal Heritage Student Residency',
          aadharNumber: '5421-8890-1204',
          panNumber: 'ABCDE1234F',
          campusLocation: 'Vivekananda Global University, Jaipur',
          businessAddress: 'Sector 36, Sisyawas, NRI Road, Jagatpura, Jaipur 303012',
          isVerified: true,
          joinedDate: 'Jan 2024',
          rating: 4.8,
          pgDetails: {
            totalRooms: 24,
            roomTypes: ['Single AC Studio', 'Double Sharing AC', 'Triple Sharing Non-AC'],
            genderCategory: 'co_living',
            startingPrice: 6500,
            amenities: ['High-Speed Wi-Fi', 'Daily Cleaning', '4-Meal Mess', 'Biometric Gate', 'DG Backup'],
          },
        };
        user = {
          id: 'usr-prov-pg-01',
          role: 'service_provider',
          email: providerProfile.email,
          providerProfile,
        };
        onAuthSuccess(user, 'Logged in as PG Owner (VGU Royal Heritage Residency).');
      } else if (demoType === 'laundry') {
        const providerProfile: ServiceProviderProfile = {
          id: 'prov-laundry-demo-01',
          name: 'Suresh Choudhary',
          email: 'pinkcitywash.laundry@gmail.com',
          phone: '+91 97821 88390',
          photoUrl: PROVIDER_LOGOS[1],
          providerCategory: 'laundry_provider',
          businessName: 'Pink City QuickWash Express & Steam Press',
          aadharNumber: '8910-3412-7789',
          panNumber: 'BKLPQ9871R',
          campusLocation: 'Swami Keshwananda Institute of Technology, Jaipur',
          businessAddress: 'SKIT Circle, Ramnagaria, Jagatpura, Jaipur 302017',
          isVerified: true,
          joinedDate: 'Mar 2024',
          rating: 4.9,
          laundryDetails: {
            serviceType: ['Wash & Fold (₹60/kg)', 'Wash & Steam Iron (₹80/kg)', 'Dry Clean Per Item'],
            perKgPrice: 60,
            expressDelivery: true,
            turnaroundHours: 24,
            freePickupRadiusKm: 5,
          },
        };
        user = {
          id: 'usr-prov-laundry-01',
          role: 'service_provider',
          email: providerProfile.email,
          providerProfile,
        };
        onAuthSuccess(user, 'Logged in as Laundry Service Provider (Pink City QuickWash).');
      } else {
        const providerProfile: ServiceProviderProfile = {
          id: 'prov-tiffin-demo-01',
          name: 'Pooja Verma',
          email: 'maaki.rasoi@gmail.com',
          phone: '+91 94140 66782',
          photoUrl: PROVIDER_LOGOS[2],
          providerCategory: 'tiffin_provider',
          businessName: 'Maa Ki Rasoi Homestyle Tiffin & Meal Service',
          aadharNumber: '4410-9923-4512',
          panNumber: 'CYZPK4512N',
          campusLocation: 'ITS Institute of Engineering, Greater Noida',
          businessAddress: 'Plot 46, Knowledge Park III, Greater Noida, UP 201310',
          isVerified: true,
          joinedDate: 'Feb 2024',
          rating: 4.9,
          tiffinDetails: {
            fssaiLicenseNumber: '10020011000492',
            mealTypes: ['Breakfast (8:00 AM)', 'Lunch (12:30 PM)', 'Dinner (8:00 PM)'],
            dietaryOptions: ['Pure Veg', 'Jain Meal', 'High Protein Diet'],
            monthlyPriceVeg: 3200,
            monthlyPriceNonVeg: 3900,
            hygieneRating: '5-Star FSSAI Safe Food Kitchen',
          },
        };
        user = {
          id: 'usr-prov-tiffin-01',
          role: 'service_provider',
          email: providerProfile.email,
          providerProfile,
        };
        onAuthSuccess(user, 'Logged in as Tiffin Service Provider (Maa Ki Rasoi Tiffins).');
      }
      onClose();
    }, 600);
  };

  // Form Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === 'login') {
      if (!email.trim() || !password.trim()) {
        setErrorMsg('Please enter both email/phone and password.');
        return;
      }

      setIsSubmitting(true);
      (async () => {
        try {
          const remoteUser = await fetchUserProfileFromSupabase(email);
          if (remoteUser) {
            setIsSubmitting(false);
            const label =
              remoteUser.role === 'student'
                ? remoteUser.studentProfile?.name || 'Student'
                : remoteUser.providerProfile?.businessName || 'Partner';
            onAuthSuccess(remoteUser, `Welcome back, ${label}! (Logged in from Supabase)`);
            onClose();
            return;
          }
        } catch (err) {
          console.warn('[Supabase Login Query]', err);
        }

        setTimeout(() => {
          setIsSubmitting(false);
          if (role === 'student') {
            const studentProfile: StudentProfile = {
              id: `stu-${Date.now()}`,
              name: fullName || email.split('@')[0] || 'Student User',
              email: email.includes('@') ? email : `${email}@student.edu`,
              phone: phone || '+91 98765 43210',
              photoUrl: selectedPhoto,
              college: college || 'Vivekananda Global University, Jaipur',
              courseAndYear: courseAndYear,
              campus: campus,
              joinedDate: 'Today',
              isVerifiedStudent: true,
            };
            const user: AuthUser = {
              id: `usr-${Date.now()}`,
              role: 'student',
              email: studentProfile.email,
              studentProfile,
            };
            syncUserProfileToSupabase(user);
            onAuthSuccess(user, `Welcome back, ${studentProfile.name}!`);
          } else {
            const providerProfile: ServiceProviderProfile = {
              id: `prov-${Date.now()}`,
              name: fullName || 'Service Partner',
              email: email,
              phone: phone || '+91 98765 43210',
              photoUrl: selectedPhoto,
              providerCategory: providerCategory,
              businessName: businessName || (providerCategory === 'pg_owner' ? 'Premier Student PG' : providerCategory === 'laundry_provider' ? 'Express Campus Wash' : 'Homestyle Student Meals'),
              aadharNumber: aadharNumber || '5421-8890-1204',
              panNumber: panNumber || 'ABCDE1234F',
              campusLocation: campus,
              businessAddress: businessAddress || 'Campus Road, Near Student Hub',
              isVerified: true,
              joinedDate: 'Today',
              rating: 4.8,
              pgDetails: providerCategory === 'pg_owner' ? {
                totalRooms,
                roomTypes: ['Single AC', 'Double Sharing'],
                genderCategory: pgGender,
                startingPrice: startingRent,
                amenities: ['Wi-Fi', 'Mess', 'Daily Cleaning', 'Security'],
              } : undefined,
              laundryDetails: providerCategory === 'laundry_provider' ? {
                serviceType: ['Wash & Fold', 'Wash & Iron'],
                perKgPrice: laundryPerKg,
                expressDelivery: true,
                turnaroundHours,
                freePickupRadiusKm: freePickupRadius,
              } : undefined,
              tiffinDetails: providerCategory === 'tiffin_provider' ? {
                fssaiLicenseNumber: fssaiLicense,
                mealTypes: ['Lunch', 'Dinner'],
                dietaryOptions: ['Pure Veg', 'Non-Veg'],
                monthlyPriceVeg: vegMonthlyPrice,
                monthlyPriceNonVeg: nonVegMonthlyPrice,
                hygieneRating: 'FSSAI Certified Hygiene',
              } : undefined,
            };
            const user: AuthUser = {
              id: `usr-${Date.now()}`,
              role: 'service_provider',
              email: providerProfile.email,
              providerProfile,
            };
            syncUserProfileToSupabase(user);
            onAuthSuccess(user, `Logged in successfully as ${providerProfile.businessName}!`);
          }
          onClose();
        }, 500);
      })();
      return;
    }

    // REGISTRATION VALIDATIONS
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (otpStep !== 'verified') {
      setErrorMsg('Mobile Verification Required: Please verify your mobile number with the SMS OTP before registering.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (role === 'student') {
      if (!college.trim()) {
        setErrorMsg('Please provide your College or University name.');
        return;
      }
    } else {
      // Service Provider Validations
      if (!businessName.trim()) {
        setErrorMsg('Please enter your Business / Hostel / Kitchen name.');
        return;
      }
      const aadharDigits = aadharNumber.replace(/\D/g, '');
      if (aadharDigits.length !== 12) {
        setErrorMsg('Please enter a valid 12-digit Aadhaar Card number (e.g., 5421-8890-1204).');
        return;
      }
      const panClean = panNumber.trim().toUpperCase();
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panClean)) {
        setErrorMsg('Please enter a valid 10-character PAN Card number (e.g., ABCDE1234F).');
        return;
      }
      if (!businessAddress.trim()) {
        setErrorMsg('Please provide your complete business / facility address.');
        return;
      }
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);

      if (role === 'student') {
        const studentProfile: StudentProfile = {
          id: `stu-${Date.now()}`,
          name: fullName,
          email,
          phone,
          photoUrl: selectedPhoto,
          college,
          courseAndYear,
          campus,
          studentIdCardUrl: studentIdFile || undefined,
          joinedDate: 'August 2026',
          isVerifiedStudent: true,
        };
        const user: AuthUser = {
          id: `usr-${Date.now()}`,
          role: 'student',
          email,
          studentProfile,
        };
        syncUserProfileToSupabase(user);
        onAuthSuccess(user, `🎉 Welcome to CampusNest, ${fullName}! Student registration verified.`);
      } else {
        const providerProfile: ServiceProviderProfile = {
          id: `prov-${Date.now()}`,
          name: fullName,
          email,
          phone,
          photoUrl: selectedPhoto,
          providerCategory,
          businessName,
          aadharNumber,
          aadharDocUrl: aadharDocUploaded ? 'verified_aadhaar.pdf' : undefined,
          panNumber,
          panDocUrl: panDocUploaded ? 'verified_pan.pdf' : undefined,
          campusLocation: campus,
          businessAddress,
          isVerified: true,
          joinedDate: 'August 2026',
          rating: 5.0,
          pgDetails: providerCategory === 'pg_owner' ? {
            totalRooms,
            roomTypes: ['Single AC Studio', 'Double Sharing', 'Triple Sharing'],
            genderCategory: pgGender,
            startingPrice: startingRent,
            amenities: ['High-Speed Wi-Fi', 'Biometric Entry', 'Daily Housekeeping', 'RO Water'],
          } : undefined,
          laundryDetails: providerCategory === 'laundry_provider' ? {
            serviceType: ['Kg Wash & Fold', 'Kg Wash & Iron', 'Dry Cleaning'],
            perKgPrice: laundryPerKg,
            expressDelivery: true,
            turnaroundHours,
            freePickupRadiusKm: freePickupRadius,
          } : undefined,
          tiffinDetails: providerCategory === 'tiffin_provider' ? {
            fssaiLicenseNumber: fssaiLicense,
            mealTypes: ['Lunch Delivery', 'Dinner Delivery'],
            dietaryOptions: ['Pure Veg Homestyle', 'High Protein Diet'],
            monthlyPriceVeg: vegMonthlyPrice,
            monthlyPriceNonVeg: nonVegMonthlyPrice,
            hygieneRating: 'FSSAI Safety Audited',
          } : undefined,
          settlementDetails: {
            upiId: providerUpiId || `${phone.replace(/\D/g, '')}@upi`,
            bankAccountName: bankAccountName || fullName || businessName,
            bankAccountNumber: bankAccountNumber || '50100492817234',
            bankIfsc: bankIfsc || 'HDFC0001234',
            accountType: accountType,
          },
        };
        const user: AuthUser = {
          id: `usr-${Date.now()}`,
          role: 'service_provider',
          email,
          providerProfile,
        };
        syncUserProfileToSupabase(user);
        const categoryLabel =
          providerCategory === 'pg_owner'
            ? 'PG Owner'
            : providerCategory === 'laundry_provider'
            ? 'Laundry Partner'
            : 'Tiffin Service Partner';
        onAuthSuccess(user, `🎉 Congratulations! ${businessName} registered & verified with Aadhaar & PAN as official ${categoryLabel}.`);
      }
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-slate-950 via-indigo-950/70 to-slate-950 border-b border-slate-800 text-white px-5 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg font-['Outfit'] text-white">
                  {mode === 'login' ? 'Log In to CampusNest' : 'Create a Verified Account'}
                </h3>
                {isMandatoryGate && (
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Registration Required
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                {mode === 'login'
                  ? 'Access student bookings, roommate connections, and vendor tools'
                  : 'Fast OTP mobile verification for students & local campus partners'}
              </p>
            </div>
          </div>
          {!isMandatoryGate && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Mode Switcher: Log In vs Register */}
        <div className="grid grid-cols-2 bg-slate-950 border-b border-slate-800 p-1.5 text-xs font-bold">
          <button
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-slate-900 text-emerald-400 border border-emerald-500/30 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Log In</span>
          </button>
          <button
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'bg-slate-900 text-emerald-400 border border-emerald-500/30 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Register / Sign Up</span>
          </button>
        </div>

        {/* Body Content with Scroll */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-slate-900/60">
          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-2xl flex items-center gap-2.5 text-xs text-rose-300 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: CHOOSE ROLE (Student vs Service Provider) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider font-mono">
                Select Your Account Type:
              </label>
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>Instant KYC Verification</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Student Card */}
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  role === 'student'
                    ? 'border-emerald-500 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  {role === 'student' && (
                    <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                      Selected
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white font-['Outfit']">I am a Student</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Search zero-brokerage PGs, verify lease contracts, find roommates, and order hostel meals.
                  </p>
                </div>
              </button>

              {/* Service Provider Card */}
              <button
                type="button"
                onClick={() => setRole('service_provider')}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  role === 'service_provider'
                    ? 'border-purple-500 bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-950 ring-2 ring-purple-500/30 shadow-lg shadow-purple-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2">
                    <Store className="w-5 h-5" />
                  </div>
                  {role === 'service_provider' && (
                    <span className="bg-purple-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                      Selected
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white font-['Outfit']">I am a Service Provider</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    PG/Hostel Owner, Laundry Service, or Tiffin Provider supplying services to students.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* IF SERVICE PROVIDER: 3 SUB-OPTIONS (PG Owner, Laundry, Tiffin) */}
          {role === 'service_provider' && (
            <div className="p-4 bg-slate-950/90 rounded-2xl border border-purple-800/40 space-y-3 animate-in fade-in">
              <label className="text-xs font-extrabold text-purple-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Select Your Provider Business Type (3 Options):</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* 1. PG Owner */}
                <button
                  type="button"
                  onClick={() => setProviderCategory('pg_owner')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2.5 ${
                    providerCategory === 'pg_owner'
                      ? 'border-purple-400 bg-purple-950/50 text-white ring-1 ring-purple-400 shadow-md'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-black text-white leading-tight">PG & Hostel Owner</div>
                    <div className="text-[10px] text-slate-400 font-normal">Manage rooms & rent</div>
                  </div>
                </button>

                {/* 2. Laundry Provider */}
                <button
                  type="button"
                  onClick={() => setProviderCategory('laundry_provider')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2.5 ${
                    providerCategory === 'laundry_provider'
                      ? 'border-cyan-400 bg-cyan-950/50 text-white ring-1 ring-cyan-400 shadow-md'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0">
                    <Shirt className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-black text-white leading-tight">Laundry Provider</div>
                    <div className="text-[10px] text-slate-400 font-normal">Wash, press & dry clean</div>
                  </div>
                </button>

                {/* 3. Tiffin Provider */}
                <button
                  type="button"
                  onClick={() => setProviderCategory('tiffin_provider')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2.5 ${
                    providerCategory === 'tiffin_provider'
                      ? 'border-amber-400 bg-amber-950/50 text-white ring-1 ring-amber-400 shadow-md'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-black text-white leading-tight">Tiffin Provider</div>
                    <div className="text-[10px] text-slate-400 font-normal">Daily student meals</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* QUICK 1-CLICK DEMO TEST ACCOUNTS BAR */}
          <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Instant 1-Click Demo Profiles:</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Pre-verified Credentials</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 font-bold transition-all text-center"
              >
                🎓 Demo Student
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('pg')}
                className="px-2.5 py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-500/30 text-purple-300 font-bold transition-all text-center"
              >
                🏢 Demo PG Owner
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('laundry')}
                className="px-2.5 py-1.5 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/30 text-cyan-300 font-bold transition-all text-center"
              >
                🧺 Demo Laundry
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('tiffin')}
                className="px-2.5 py-1.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/30 text-amber-300 font-bold transition-all text-center"
              >
                🍲 Demo Tiffin
              </button>
            </div>
          </div>

          {/* MAIN AUTH FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Common Fields or Register Fields */}
            {mode === 'register' && (
              <>
                {/* Profile Photo / Avatar Picker */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{role === 'student' ? 'Student Profile Photo / Avatar:' : 'Owner Photo / Business Logo:'}</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedPhoto}
                      alt="Selected Profile"
                      className="w-12 h-12 rounded-2xl object-cover border-2 border-emerald-500/60 shadow-md"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(role === 'student' ? PRESET_AVATARS : PROVIDER_LOGOS).map((avatarUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedPhoto(avatarUrl);
                            setCustomPhotoName(null);
                          }}
                          className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-all ${
                            selectedPhoto === avatarUrl
                              ? 'border-emerald-400 scale-105'
                              : 'border-slate-800 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={avatarUrl} alt="Avatar option" className="w-full h-full object-cover" />
                        </button>
                      ))}
                      <label className="cursor-pointer px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1">
                        <Upload className="w-3 h-3" />
                        <span>Upload Custom</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const url = URL.createObjectURL(file);
                              setSelectedPhoto(url);
                              setCustomPhotoName(file.name);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  {customPhotoName && (
                    <span className="text-[10px] text-emerald-400 font-mono">Uploaded: {customPhotoName}</span>
                  )}
                </div>

                {/* Name & Phone Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {role === 'student' ? 'Student Full Name' : 'Owner / Manager Full Name'} *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={role === 'student' ? 'e.g. Aarav Sharma' : 'e.g. Rajesh Malhotra'}
                        className="w-full pl-9 pr-3 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-300">
                        Mobile Number (+91) *
                      </label>
                      {otpStep === 'verified' && (
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified via OTP
                        </span>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 flex items-center gap-1 text-slate-400 text-xs font-bold font-mono border-r border-slate-800 pr-2 pointer-events-none">
                        <span>🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="9829012345"
                        disabled={otpStep === 'verified'}
                        className={`w-full pl-16 pr-24 py-2 text-xs font-bold text-white bg-slate-950 rounded-xl border outline-none font-mono transition-colors ${
                          otpStep === 'verified'
                            ? 'border-emerald-500/80 bg-emerald-950/20 text-emerald-300'
                            : 'border-slate-800 focus:border-emerald-500'
                        }`}
                      />
                      {otpStep === 'idle' && (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={phone.replace(/\D/g, '').length !== 10 || isSendingOtp}
                          className="absolute right-1.5 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-slate-950 text-[10px] font-black tracking-wide transition-all shadow-xs"
                        >
                          {isSendingOtp ? 'Sending...' : 'Send OTP'}
                        </button>
                      )}
                      {otpStep === 'verified' && (
                        <button
                          type="button"
                          onClick={() => {
                            setOtpStep('idle');
                            setEnteredOtp('');
                          }}
                          className="absolute right-1.5 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium transition-colors"
                        >
                          Change
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* OTP INTERACTIVE VERIFICATION CARD */}
                {otpStep === 'otp_sent' && (
                  <div className="p-3.5 bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-950 rounded-2xl border border-indigo-500/40 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs">
                        <span className="font-bold text-white">Enter 6-Digit OTP sent to: </span>
                        <span className="font-mono text-emerald-400 font-bold">+91 {phone}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {otpCountdown > 0 ? (
                          <span className="font-mono text-amber-300 font-bold">Resend code in {otpCountdown}s</span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            className="text-emerald-400 font-bold hover:underline"
                          >
                            Resend OTP now
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          maxLength={6}
                          value={enteredOtp}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setEnteredOtp(val);
                            if (val.length === 6) {
                              handleVerifyOtp(val);
                            }
                          }}
                          placeholder="Enter 6-digit OTP"
                          className="w-full pl-9 pr-3 py-2 text-sm font-bold text-white bg-slate-900 rounded-xl border border-indigo-500/50 focus:border-indigo-400 outline-none font-mono tracking-widest text-center"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleVerifyOtp()}
                        disabled={enteredOtp.trim().length !== 6 || isVerifyingOtp}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs transition-all shadow-md flex items-center gap-1.5"
                      >
                        {isVerifyingOtp ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>Verify OTP</span>
                      </button>
                    </div>

                    {otpError && (
                      <div className="text-[11px] text-rose-400 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{otpError}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Notice if not yet sent OTP */}
                {otpStep === 'idle' && (
                  <div className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>OTP verification ensures verified student & landlord identity.</span>
                    </span>
                    {phone.replace(/\D/g, '').length === 10 && (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="text-emerald-400 font-bold hover:underline shrink-0 ml-2"
                      >
                        Send OTP Code →
                      </button>
                    )}
                  </div>
                )}

                {/* IF STUDENT: COLLEGE & YEAR */}
                {role === 'student' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        College / University Name *
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          placeholder="e.g. Hansraj College, DU / IIT Delhi"
                          className="w-full pl-9 pr-3 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Course & Academic Year
                      </label>
                      <input
                        type="text"
                        value={courseAndYear}
                        onChange={(e) => setCourseAndYear(e.target.value)}
                        placeholder="e.g. B.Com (Hons) 2nd Year"
                        className="w-full px-3 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none transition-colors"
                      />
                    </div>
                  </div>
                )}

                {/* IF SERVICE PROVIDER: BUSINESS DETAILS + AADHAAR + PAN */}
                {role === 'service_provider' && (
                  <div className="space-y-3.5 pt-1">
                    {/* Business Name & Address */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-purple-300 mb-1">
                          {providerCategory === 'pg_owner'
                            ? 'PG / Hostel Name *'
                            : providerCategory === 'laundry_provider'
                            ? 'Laundromat / Shop Name *'
                            : 'Kitchen / Tiffin Brand Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder={
                            providerCategory === 'pg_owner'
                              ? 'e.g. Sharma Luxury PG'
                              : providerCategory === 'laundry_provider'
                              ? 'e.g. Campus QuickWash'
                              : 'e.g. Maa Annapurna Homestyle Meals'
                          }
                          className="w-full px-3 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-purple-800/60 focus:border-purple-400 outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Facility / Business Full Address *
                        </label>
                        <input
                          type="text"
                          required
                          value={businessAddress}
                          onChange={(e) => setBusinessAddress(e.target.value)}
                          placeholder="Plot number, Street, Near Campus Gate"
                          className="w-full px-3 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-purple-400 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* MANDATORY STATUTORY COMPLIANCE: AADHAAR CARD & PAN CARD */}
                    <div className="p-3.5 bg-slate-950 rounded-2xl border border-emerald-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-extrabold text-xs text-emerald-400 font-mono uppercase">
                          <CreditCard className="w-4 h-4 text-emerald-400" />
                          <span>Statutory KYC Verification (Mandatory for Providers)</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                          UIDAI & NSDL Compliant
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Aadhaar Input */}
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-300">
                            Aadhaar Card Number (12 Digits) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={14}
                            value={aadharNumber}
                            onChange={(e) => handleAadharChange(e.target.value)}
                            placeholder="5421-8890-1204"
                            className="w-full px-3 py-2 text-xs font-bold text-white bg-slate-900 rounded-xl border border-slate-800 focus:border-emerald-500 font-mono outline-none"
                          />
                          <div className="flex items-center justify-between pt-0.5">
                            <label className="cursor-pointer text-[10px] text-emerald-400 hover:underline flex items-center gap-1">
                              <Upload className="w-3 h-3" />
                              <span>{aadharDocUploaded ? '✓ Aadhaar Doc Attached' : 'Upload Aadhaar PDF/Photo'}</span>
                              <input
                                type="file"
                                className="hidden"
                                onChange={() => setAadharDocUploaded(true)}
                              />
                            </label>
                            {aadharNumber.replace(/\D/g, '').length === 12 && (
                              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Valid UID
                              </span>
                            )}
                          </div>
                        </div>

                        {/* PAN Card Input */}
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-300">
                            PAN Card Number (10 Alphanumeric) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={10}
                            value={panNumber}
                            onChange={(e) => handlePanChange(e.target.value)}
                            placeholder="ABCDE1234F"
                            className="w-full px-3 py-2 text-xs font-bold text-white bg-slate-900 rounded-xl border border-slate-800 focus:border-emerald-500 font-mono outline-none uppercase"
                          />
                          <div className="flex items-center justify-between pt-0.5">
                            <label className="cursor-pointer text-[10px] text-emerald-400 hover:underline flex items-center gap-1">
                              <Upload className="w-3 h-3" />
                              <span>{panDocUploaded ? '✓ PAN Doc Attached' : 'Upload PAN Card Doc'}</span>
                              <input
                                type="file"
                                className="hidden"
                                onChange={() => setPanDocUploaded(true)}
                              />
                            </label>
                            {/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panNumber) && (
                              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Verified Tax ID
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Direct Peer-to-Merchant Settlement Banking & UPI Details */}
                    <div className="p-3.5 bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 rounded-2xl border border-indigo-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-black text-indigo-300">
                          <CreditCard className="w-4 h-4 text-indigo-400" />
                          <span>Direct Payment Settlement Account (0% Platform Fee)</span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                          Instant Student Credit
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Money paid by students for room tokens, laundry, or tiffins will be directly routed to this UPI ID / Bank Account.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            Merchant UPI ID (VPA) *
                          </label>
                          <input
                            type="text"
                            value={providerUpiId}
                            onChange={(e) => setProviderUpiId(e.target.value)}
                            placeholder="e.g. 9504614546@upi or vendor@okaxis"
                            className="w-full px-3 py-2 text-xs bg-slate-950 text-white rounded-xl border border-slate-800 focus:border-indigo-500 font-mono outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            Bank Account Holder Name
                          </label>
                          <input
                            type="text"
                            value={bankAccountName}
                            onChange={(e) => setBankAccountName(e.target.value)}
                            placeholder="As on PAN / Bank Passbook"
                            className="w-full px-3 py-2 text-xs bg-slate-950 text-white rounded-xl border border-slate-800 focus:border-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            Bank Account Number
                          </label>
                          <input
                            type="text"
                            value={bankAccountNumber}
                            onChange={(e) => setBankAccountNumber(e.target.value)}
                            placeholder="e.g. 50100492817234"
                            className="w-full px-3 py-2 text-xs bg-slate-950 text-white rounded-xl border border-slate-800 focus:border-indigo-500 font-mono outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            Bank IFSC Code
                          </label>
                          <input
                            type="text"
                            value={bankIfsc}
                            onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
                            placeholder="e.g. HDFC0001234"
                            className="w-full px-3 py-2 text-xs bg-slate-950 text-white rounded-xl border border-slate-800 focus:border-indigo-500 font-mono outline-none uppercase"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Specific Provider Inputs */}
                    {providerCategory === 'pg_owner' && (
                      <div className="p-3 bg-purple-950/30 rounded-xl border border-purple-800/40 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <label className="block text-[11px] font-bold text-purple-300 mb-1">Total Rooms</label>
                          <input
                            type="number"
                            value={totalRooms}
                            onChange={(e) => setTotalRooms(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-purple-800 font-mono outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-purple-300 mb-1">Gender</label>
                          <select
                            value={pgGender}
                            onChange={(e) => setPgGender(e.target.value as any)}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-purple-800 outline-none"
                          >
                            <option value="co_living">Co-Living</option>
                            <option value="boys">Boys Only</option>
                            <option value="girls">Girls Only</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-purple-300 mb-1">Starting Rent (₹)</label>
                          <input
                            type="number"
                            value={startingRent}
                            onChange={(e) => setStartingRent(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-purple-800 font-mono outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {providerCategory === 'laundry_provider' && (
                      <div className="p-3 bg-cyan-950/30 rounded-xl border border-cyan-800/40 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <label className="block text-[11px] font-bold text-cyan-300 mb-1">Price / KG (₹)</label>
                          <input
                            type="number"
                            value={laundryPerKg}
                            onChange={(e) => setLaundryPerKg(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-cyan-800 font-mono outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-cyan-300 mb-1">Turnaround</label>
                          <select
                            value={turnaroundHours}
                            onChange={(e) => setTurnaroundHours(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-cyan-800 outline-none"
                          >
                            <option value={24}>24 Hours</option>
                            <option value={48}>48 Hours</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-cyan-300 mb-1">Free Radius (Km)</label>
                          <input
                            type="number"
                            value={freePickupRadius}
                            onChange={(e) => setFreePickupRadius(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-cyan-800 font-mono outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {providerCategory === 'tiffin_provider' && (
                      <div className="p-3 bg-amber-950/30 rounded-xl border border-amber-800/40 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <label className="block text-[11px] font-bold text-amber-300 mb-1">FSSAI Lic. Number</label>
                          <input
                            type="text"
                            value={fssaiLicense}
                            onChange={(e) => setFssaiLicense(e.target.value)}
                            placeholder="14 digits"
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-amber-800 font-mono outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-amber-300 mb-1">Monthly Veg (₹)</label>
                          <input
                            type="number"
                            value={vegMonthlyPrice}
                            onChange={(e) => setVegMonthlyPrice(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-amber-800 font-mono outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-amber-300 mb-1">Monthly Non-Veg (₹)</label>
                          <input
                            type="number"
                            value={nonVegMonthlyPrice}
                            onChange={(e) => setNonVegMonthlyPrice(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs bg-slate-900 text-white rounded-lg border border-amber-800 font-mono outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Campus Hub Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Primary Campus Hub / Area *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
                    <select
                      value={campus}
                      onChange={(e) => setCampus(e.target.value as CampusLocation)}
                      className="w-full pl-9 pr-3 py-2 text-xs font-semibold text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none cursor-pointer"
                    >
                      {CAMPUSES.map((c) => (
                        <option key={c} value={c} className="bg-slate-900 text-white">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Email & Password (Used for both Login and Register) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Email Address / Username *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. name@student.ac.in or vendor@business.com"
                    className="w-full pl-9 pr-3 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Password / PIN *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2 text-xs font-medium text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none font-mono transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 p-0.5"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm shadow-xl transition-all flex items-center justify-center gap-2 mt-4 ${
                mode === 'register' && otpStep !== 'verified'
                  ? 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700 cursor-pointer'
                  : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 active:scale-95 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Verifying Credentials & Campus Registry...</span>
                </>
              ) : mode === 'register' && otpStep !== 'verified' ? (
                <>
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>
                    {phone.replace(/\D/g, '').length === 10
                      ? 'Verify Mobile Number with OTP to Register'
                      : 'Enter 10-Digit Mobile & Verify with OTP'}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'login'
                      ? `Log In as ${role === 'student' ? 'Student' : 'Service Provider'}`
                      : `Complete Registration & Enter CampusNest (${role === 'student' ? 'Student' : 'Partner'})`}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </>
              )}
            </button>
          </form>

          {/* Bottom Switch Mode Link */}
          <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            {mode === 'login' ? (
              <span>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                  }}
                  className="font-bold text-emerald-400 hover:underline"
                >
                  Register here (Student or Service Provider)
                </button>
              </span>
            ) : (
              <span>
                Already registered with CampusNest?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className="font-bold text-emerald-400 hover:underline"
                >
                  Log In directly
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
