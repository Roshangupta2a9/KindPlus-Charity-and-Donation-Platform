import { createClient } from '@supabase/supabase-js';
import {
  AuthUser,
  StudentProfile,
  ServiceProviderProfile,
  PGListing,
  LaundryOrder,
  TiffinSubscription,
  Review,
  RoommateProfile,
} from '../types';

const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('your-project')
);

// Initialize Supabase Client
export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

/* =========================================================================
   DATABASE SYNC & PERSISTENCE HELPERS
   ========================================================================= */

/**
 * 1. Save or Update User Profile (Student or Service Provider)
 */
export async function syncUserProfileToSupabase(user: AuthUser): Promise<{ success: boolean; error?: any }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };

  try {
    const role = user.role;
    const profileData = {
      id: user.id,
      email: user.email,
      role: role,
      phone: role === 'student' ? user.studentProfile?.phone : user.providerProfile?.phone,
      name: role === 'student' ? user.studentProfile?.name : user.providerProfile?.name,
      photo_url: role === 'student' ? user.studentProfile?.photoUrl : user.providerProfile?.photoUrl,
      campus: role === 'student' ? user.studentProfile?.campus : user.providerProfile?.campusLocation,
      student_profile: user.studentProfile ? JSON.stringify(user.studentProfile) : null,
      provider_profile: user.providerProfile ? JSON.stringify(user.providerProfile) : null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('profiles').upsert(profileData, { onConflict: 'id' });
    if (error) throw error;

    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Sync Profile Error]', err);
    return { success: false, error: err };
  }
}

/**
 * 2. Fetch User Profile by ID or Phone/Email
 */
export async function fetchUserProfileFromSupabase(userIdOrEmail: string): Promise<AuthUser | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .or(`id.eq.${userIdOrEmail},email.eq.${userIdOrEmail},phone.eq.${userIdOrEmail}`)
      .single();

    if (error || !data) return null;

    const studentProfile: StudentProfile | undefined = data.student_profile
      ? typeof data.student_profile === 'string'
        ? JSON.parse(data.student_profile)
        : data.student_profile
      : undefined;

    const providerProfile: ServiceProviderProfile | undefined = data.provider_profile
      ? typeof data.provider_profile === 'string'
        ? JSON.parse(data.provider_profile)
        : data.provider_profile
      : undefined;

    return {
      id: data.id,
      role: data.role,
      email: data.email,
      studentProfile,
      providerProfile,
    };
  } catch (err) {
    console.warn('[Supabase Fetch Profile Error]', err);
    return null;
  }
}

/**
 * 3. PG Listings CRUD
 */
export async function syncPgListingToSupabase(pg: PGListing): Promise<{ success: boolean; error?: any }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };

  try {
    const record = {
      id: pg.id,
      name: pg.name,
      tagline: pg.tagline,
      campus: pg.campus,
      address: pg.address,
      distance_to_college_km: pg.distanceToCollegeKm,
      nearest_landmark: pg.nearestMetroOrLandmark,
      gender: pg.gender,
      price_start: pg.priceStart,
      room_options: JSON.stringify(pg.roomOptions),
      amenities: pg.amenities,
      rules: JSON.stringify(pg.rules),
      owner: JSON.stringify(pg.owner),
      photos: pg.photos,
      ratings: JSON.stringify(pg.ratings),
      review_count: pg.reviewCount,
      sample_lease_text: pg.sampleLeaseText,
      featured: pg.featured || false,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('pg_listings').upsert(record, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Sync PG Error]', err);
    return { success: false, error: err };
  }
}

export async function fetchPgListingsFromSupabase(): Promise<PGListing[] | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase.from('pg_listings').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;

    return data.map((row) => ({
      id: row.id,
      name: row.name,
      tagline: row.tagline,
      campus: row.campus,
      address: row.address,
      distanceToCollegeKm: Number(row.distance_to_college_km),
      nearestMetroOrLandmark: row.nearest_landmark,
      gender: row.gender,
      priceStart: Number(row.price_start),
      roomOptions: typeof row.room_options === 'string' ? JSON.parse(row.room_options) : row.room_options,
      amenities: Array.isArray(row.amenities) ? row.amenities : [],
      rules: typeof row.rules === 'string' ? JSON.parse(row.rules) : row.rules,
      owner: typeof row.owner === 'string' ? JSON.parse(row.owner) : row.owner,
      photos: Array.isArray(row.photos) ? row.photos : [],
      ratings: typeof row.ratings === 'string' ? JSON.parse(row.ratings) : row.ratings,
      reviewCount: Number(row.review_count || 0),
      sampleLeaseText: row.sample_lease_text,
      featured: Boolean(row.featured),
    }));
  } catch (err) {
    console.warn('[Supabase Fetch PGs Error]', err);
    return null;
  }
}

/**
 * 4. Laundry Orders CRUD
 */
export async function syncLaundryOrderToSupabase(order: LaundryOrder): Promise<{ success: boolean; error?: any }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };

  try {
    const record = {
      id: order.id,
      order_number: order.orderNumber,
      vendor_id: order.vendorId,
      vendor_name: order.vendorName,
      service_type: order.serviceType,
      weight_kg: order.weightKg || null,
      itemized_list: order.itemizedList ? JSON.stringify(order.itemizedList) : null,
      pickup_date: order.pickupDate,
      pickup_slot: order.pickupSlot,
      delivery_date: order.deliveryDate,
      delivery_slot: order.deliverySlot,
      hostel_address: order.hostelAddress,
      room_number: order.roomNumber,
      student_name: order.studentName,
      student_phone: order.studentPhone,
      total_amount: order.totalAmount,
      status: order.status,
      payment_status: order.paymentStatus,
      payment_method: order.paymentMethod,
      status_timeline: JSON.stringify(order.statusTimeline),
      created_at: order.createdAt || new Date().toISOString(),
    };

    const { error } = await supabase.from('laundry_orders').upsert(record, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Sync Laundry Order Error]', err);
    return { success: false, error: err };
  }
}

export async function fetchLaundryOrdersFromSupabase(studentPhone?: string): Promise<LaundryOrder[] | null> {
  if (!isSupabaseConfigured) return null;

  try {
    let query = supabase.from('laundry_orders').select('*').order('created_at', { ascending: false });
    if (studentPhone) {
      query = query.eq('student_phone', studentPhone);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) return null;

    return data.map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      vendorId: row.vendor_id,
      vendorName: row.vendor_name,
      serviceType: row.service_type,
      weightKg: row.weight_kg ? Number(row.weight_kg) : undefined,
      itemizedList: row.itemized_list ? (typeof row.itemized_list === 'string' ? JSON.parse(row.itemized_list) : row.itemized_list) : undefined,
      pickupDate: row.pickup_date,
      pickupSlot: row.pickup_slot,
      deliveryDate: row.delivery_date,
      deliverySlot: row.delivery_slot,
      hostelAddress: row.hostel_address,
      roomNumber: row.room_number,
      studentName: row.student_name,
      studentPhone: row.student_phone,
      totalAmount: Number(row.total_amount),
      status: row.status,
      paymentStatus: row.payment_status,
      paymentMethod: row.payment_method,
      createdAt: row.created_at,
      statusTimeline: typeof row.status_timeline === 'string' ? JSON.parse(row.status_timeline) : row.status_timeline,
    }));
  } catch (err) {
    console.warn('[Supabase Fetch Laundry Orders Error]', err);
    return null;
  }
}

/**
 * 5. Tiffin Subscriptions CRUD
 */
export async function syncTiffinSubscriptionToSupabase(sub: TiffinSubscription): Promise<{ success: boolean; error?: any }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };

  try {
    const record = {
      id: sub.id,
      plan_id: sub.planId,
      plan_name: sub.planName,
      vendor_name: sub.vendorName,
      duration: sub.duration,
      start_date: sub.startDate,
      end_date: sub.endDate,
      dietary: sub.dietary,
      meal_type: sub.mealType,
      student_name: sub.studentName,
      student_phone: sub.studentPhone,
      delivery_address: sub.deliveryAddress,
      total_paid: sub.totalPaid,
      paused_dates: sub.pausedDates || [],
      credit_adjusted_rs: sub.creditAdjustedRs,
      status: sub.status,
      recurring_upi_mandate_id: sub.recurringUpiMandateId || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('tiffin_subscriptions').upsert(record, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Sync Tiffin Subscription Error]', err);
    return { success: false, error: err };
  }
}

export async function fetchTiffinSubscriptionsFromSupabase(studentPhone?: string): Promise<TiffinSubscription[] | null> {
  if (!isSupabaseConfigured) return null;

  try {
    let query = supabase.from('tiffin_subscriptions').select('*').order('created_at', { ascending: false });
    if (studentPhone) {
      query = query.eq('student_phone', studentPhone);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) return null;

    return data.map((row) => ({
      id: row.id,
      planId: row.plan_id,
      planName: row.plan_name,
      vendorName: row.vendor_name,
      duration: row.duration,
      startDate: row.start_date,
      endDate: row.end_date,
      dietary: row.dietary,
      mealType: row.meal_type,
      studentName: row.student_name,
      studentPhone: row.student_phone,
      deliveryAddress: row.delivery_address,
      totalPaid: Number(row.total_paid),
      pausedDates: Array.isArray(row.paused_dates) ? row.paused_dates : [],
      creditAdjustedRs: Number(row.credit_adjusted_rs || 0),
      status: row.status,
      recurringUpiMandateId: row.recurring_upi_mandate_id,
    }));
  } catch (err) {
    console.warn('[Supabase Fetch Tiffin Subscriptions Error]', err);
    return null;
  }
}

/**
 * 6. Reviews CRUD
 */
export async function syncReviewToSupabase(pgId: string, review: Review): Promise<{ success: boolean; error?: any }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };

  try {
    const record = {
      id: review.id,
      pg_id: pgId,
      student_name: review.studentName,
      student_college: review.studentCollege,
      room_type: review.roomType || null,
      rating: review.rating,
      dimension_ratings: JSON.stringify(review.dimensionRatings),
      comment: review.comment,
      date: review.date,
      verified_student: review.verifiedStudent,
      helpful_count: review.helpfulCount || 0,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('reviews').upsert(record, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Sync Review Error]', err);
    return { success: false, error: err };
  }
}

/**
 * 7. Roommate Profiles CRUD
 */
export async function syncRoommateProfileToSupabase(profile: RoommateProfile): Promise<{ success: boolean; error?: any }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };

  try {
    const record = {
      id: profile.id,
      name: profile.name,
      avatar: profile.avatar,
      college: profile.college,
      branch: profile.branch,
      year: profile.year,
      gender: profile.gender,
      campus: profile.campus,
      budget_min: profile.budgetRange.min,
      budget_max: profile.budgetRange.max,
      sleep_schedule: profile.sleepSchedule,
      study_habit: profile.studyHabit,
      food_preference: profile.foodPreference,
      cleanliness_level: profile.cleanlinessLevel,
      smoking_drinking: profile.smokingOrDrinking,
      ac_preference: profile.acPreference,
      bio: profile.bio,
      interests: profile.interests,
      looking_for_room_in: profile.lookingForRoomIn,
      contact_whatsapp: profile.contactWhatsapp,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('roommate_profiles').upsert(record, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Sync Roommate Profile Error]', err);
    return { success: false, error: err };
  }
}
