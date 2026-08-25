export type CampusLocation =
  | 'Vivekananda Global University, Jaipur'
  | 'Swami Keshwananda Institute of Technology, Jaipur'
  | 'ITS Institute of Engineering, Greater Noida'
  | 'Maharshi Vishwamitra College, Buxar'
  | 'Maharshi Chauwan College, Buxar'
  | 'Cambridge School Chausa, Buxar';

export type UserRole = 'student' | 'service_provider';

export type ServiceProviderCategory = 'pg_owner' | 'laundry_provider' | 'tiffin_provider';

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photoUrl: string;
  college: string;
  courseAndYear: string;
  campus: CampusLocation;
  studentIdCardUrl?: string;
  bio?: string;
  joinedDate: string;
  isVerifiedStudent: boolean;
}

export interface ServiceProviderProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photoUrl: string;
  providerCategory: ServiceProviderCategory;
  businessName: string;
  aadharNumber: string;
  aadharDocUrl?: string;
  panNumber: string;
  panDocUrl?: string;
  campusLocation: CampusLocation;
  businessAddress: string;
  isVerified: boolean;
  joinedDate: string;
  rating: number;
  // Category specific details
  pgDetails?: {
    totalRooms: number;
    roomTypes: string[];
    genderCategory: 'boys' | 'girls' | 'co_living';
    startingPrice: number;
    amenities: string[];
  };
  laundryDetails?: {
    serviceType: string[];
    perKgPrice: number;
    expressDelivery: boolean;
    turnaroundHours: number;
    freePickupRadiusKm: number;
  };
  tiffinDetails?: {
    fssaiLicenseNumber: string;
    mealTypes: string[];
    dietaryOptions: string[];
    monthlyPriceVeg: number;
    monthlyPriceNonVeg?: number;
    hygieneRating: string;
  };
  // Direct Settlement / Payout Banking & UPI Details
  settlementDetails?: {
    upiId?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    bankIfsc?: string;
    bankName?: string;
    accountType?: 'savings' | 'current';
  };
}

export interface AuthUser {
  id: string;
  role: UserRole;
  email: string;
  token?: string;
  studentProfile?: StudentProfile;
  providerProfile?: ServiceProviderProfile;
}

export type RoomSharingType = 'single' | 'double' | 'triple' | 'four_sharing';
export type GenderCategory = 'boys' | 'girls' | 'co_living';

export interface RoomOption {
  type: RoomSharingType;
  label: string;
  monthlyRent: number;
  securityDeposit: number;
  acAvailable: boolean;
  attachedBathroom: boolean;
  balcony: boolean;
  availableBeds: number;
}

export interface DimensionRatings {
  cleanliness: number;
  foodTaste?: number;
  timeliness?: number;
  ownerBehavior: number;
  safety: number;
  overall: number;
}

export interface Review {
  id: string;
  studentName: string;
  studentCollege: string;
  roomType?: string;
  rating: number;
  dimensionRatings: DimensionRatings;
  comment: string;
  date: string;
  verifiedStudent: boolean;
  helpfulCount: number;
}

export interface PGListing {
  id: string;
  name: string;
  tagline: string;
  campus: CampusLocation;
  address: string;
  distanceToCollegeKm: number;
  nearestMetroOrLandmark: string;
  gender: GenderCategory;
  priceStart: number;
  roomOptions: RoomOption[];
  amenities: string[];
  rules: {
    gateClosingTime: string;
    guestPolicy: string;
    smokingDrinking: boolean;
    nonVegCooking: boolean;
  };
  owner: {
    name: string;
    phone: string;
    whatsapp: string;
    verifiedAadhaar: boolean;
    verifiedProperty: boolean;
    responseTimeMinutes: number;
  };
  photos: string[];
  ratings: DimensionRatings;
  reviewCount: number;
  sampleLeaseText?: string;
  featured?: boolean;
}

export interface RoommateProfile {
  id: string;
  name: string;
  avatar: string;
  college: string;
  branch: string;
  year: string;
  gender: 'male' | 'female' | 'other';
  campus: CampusLocation;
  budgetRange: { min: number; max: number };
  sleepSchedule: 'night_owl' | 'early_bird' | 'flexible';
  studyHabit: 'pin_drop_silence' | 'group_study' | 'background_music';
  foodPreference: 'pure_veg' | 'non_veg_ok' | 'jain' | 'vegan';
  cleanlinessLevel: 'super_tidy' | 'moderate' | 'relaxed';
  smokingOrDrinking: 'strictly_no' | 'occasionally' | 'flexible';
  acPreference: 'must_have' | 'cooler_fine' | 'fan_only';
  bio: string;
  interests: string[];
  lookingForRoomIn: string[];
  contactWhatsapp: string;
}

export type LaundryServiceType = 'kg_wash_fold' | 'kg_wash_iron' | 'dry_clean_per_item' | 'steam_iron_per_item';
export type LaundryOrderStatus = 'placed' | 'picked_up' | 'washing' | 'ironing' | 'out_for_delivery' | 'delivered';

export interface LaundryItemRate {
  id: string;
  name: string;
  category: 'dailywear' | 'formal' | 'heavywear' | 'bedding';
  washAndIronPrice: number;
  dryCleanPrice: number;
  iconName: string;
}

export interface LaundryVendor {
  id: string;
  name: string;
  campus: CampusLocation;
  rating: number;
  reviewCount: number;
  pricePerKgWashFold: number;
  pricePerKgWashIron: number;
  expressAvailable: boolean;
  turnaroundHours: number;
  freePickupMinKg: number;
  pickupSlots: string[];
  bannerImage: string;
}

export interface LaundryOrder {
  id: string;
  orderNumber: string;
  vendorId: string;
  vendorName: string;
  serviceType: LaundryServiceType;
  weightKg?: number;
  itemizedList?: { itemName: string; qty: number; unitPrice: number }[];
  pickupDate: string;
  pickupSlot: string;
  deliveryDate: string;
  deliverySlot: string;
  hostelAddress: string;
  roomNumber: string;
  studentName: string;
  studentPhone: string;
  totalAmount: number;
  status: LaundryOrderStatus;
  paymentStatus: 'paid' | 'pending' | 'cod';
  paymentMethod: string;
  createdAt: string;
  statusTimeline: {
    status: LaundryOrderStatus;
    time: string;
    completed: boolean;
    note: string;
  }[];
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'all_three' | 'lunch_dinner';
export type DietaryType = 'pure_veg' | 'non_veg' | 'jain' | 'high_protein';

export interface DayMenu {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  breakfast: string;
  lunch: string;
  dinner: string;
  specialAddon?: string;
  caloriesApprox: number;
  proteinApproxGrams: number;
}

export interface TiffinPlan {
  id: string;
  name: string;
  vendorName: string;
  campus: CampusLocation;
  dietary: DietaryType;
  includedMeals: MealType;
  priceDaily: number;
  priceWeekly: number;
  priceMonthly: number;
  rating: number;
  reviewCount: number;
  fssaiLicense: string;
  deliveryTimings: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
  weeklyMenu: DayMenu[];
  photos: string[];
  features: string[];
}

export interface TiffinSubscription {
  id: string;
  planId: string;
  planName: string;
  vendorName: string;
  duration: 'weekly' | 'monthly';
  startDate: string;
  endDate: string;
  dietary: DietaryType;
  mealType: MealType;
  studentName: string;
  studentPhone: string;
  deliveryAddress: string;
  totalPaid: number;
  pausedDates: string[]; // YYYY-MM-DD
  creditAdjustedRs: number;
  status: 'active' | 'paused' | 'expired';
  recurringUpiMandateId?: string;
}

export type PaymentMethodType = 'upi_qr' | 'upi_intent' | 'net_banking' | 'cards' | 'upi_mandate';

export interface PaymentTransaction {
  id: string;
  transactionRef: string;
  serviceType: 'pg_booking' | 'laundry_order' | 'tiffin_sub';
  title: string;
  amount: number;
  method: PaymentMethodType;
  paymentProvider: string; // e.g. "PhonePe UPI", "HDFC NetBanking", "RuPay Debit"
  upiId?: string;
  bankName?: string;
  status: 'success' | 'pending' | 'failed';
  date: string;
  invoiceUrl?: string;
  mandateDetails?: {
    mandateId: string;
    monthlyLimit: number;
    nextDebitDate: string;
    active: boolean;
  };
}

export interface LeaseRedFlag {
  clause: string;
  risk: 'High' | 'Medium' | 'Low';
  explanation: string;
}

export interface LeaseAnalysisResult {
  riskLevel: 'Low' | 'Moderate' | 'High';
  score: number;
  summary: string;
  redFlags: LeaseRedFlag[];
  safeClauses: string[];
  recommendation: string;
}

export interface ReviewSummaryResult {
  pros: string[];
  cons: string[];
  sentimentScore: number;
  studentConsensus: string;
}

export interface MealPlanResult {
  planName: string;
  dailyCalories: number;
  proteinGrams: number;
  recommendedTiffinPlan: string;
  weeklyCostEstimate: string;
  tips: string[];
}
