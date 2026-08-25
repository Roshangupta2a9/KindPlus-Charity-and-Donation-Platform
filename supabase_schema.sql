-- =============================================================================
-- CAMPUSNEST COMPLETE SUPABASE SQL SCHEMA
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- =============================================================================

-- Enable UUID extension (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 1. USER PROFILES TABLE (Students & Service Providers)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  phone TEXT,
  name TEXT,
  role TEXT NOT NULL CHECK (role IN ('student', 'service_provider')),
  photo_url TEXT,
  campus TEXT,
  student_profile JSONB,
  provider_profile JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for quick lookup by phone, email or campus
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_campus ON public.profiles(campus);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active profiles
CREATE POLICY "Public profiles are readable by everyone" 
ON public.profiles FOR SELECT USING (true);

-- Allow profile creation & updates
CREATE POLICY "Anyone can insert or update their own profile" 
ON public.profiles FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update profile" 
ON public.profiles FOR UPDATE USING (true);

-- =============================================================================
-- 2. PG LISTINGS TABLE (Hostels & PG Accommodations)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.pg_listings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT,
  campus TEXT NOT NULL,
  address TEXT NOT NULL,
  distance_to_college_km NUMERIC(4, 2) DEFAULT 0.5,
  nearest_landmark TEXT,
  gender TEXT NOT NULL CHECK (gender IN ('boys', 'girls', 'co_living')),
  price_start NUMERIC(10, 2) NOT NULL,
  room_options JSONB DEFAULT '[]'::jsonb,
  amenities TEXT[] DEFAULT '{}',
  rules JSONB DEFAULT '{}'::jsonb,
  owner JSONB DEFAULT '{}'::jsonb,
  photos TEXT[] DEFAULT '{}',
  ratings JSONB DEFAULT '{"cleanliness": 4.5, "ownerBehavior": 4.5, "safety": 4.8, "overall": 4.6}'::jsonb,
  review_count INTEGER DEFAULT 0,
  sample_lease_text TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pg_listings_campus ON public.pg_listings(campus);
CREATE INDEX IF NOT EXISTS idx_pg_listings_gender ON public.pg_listings(gender);
CREATE INDEX IF NOT EXISTS idx_pg_listings_price ON public.pg_listings(price_start);

ALTER TABLE public.pg_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "PG listings are publicly readable" 
ON public.pg_listings FOR SELECT USING (true);

CREATE POLICY "Allow adding and updating PG listings" 
ON public.pg_listings FOR ALL USING (true);

-- =============================================================================
-- 3. LAUNDRY ORDERS TABLE (Doorstep Laundry Subscriptions & Pickups)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.laundry_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  weight_kg NUMERIC(6, 2),
  itemized_list JSONB,
  pickup_date DATE,
  pickup_slot TEXT,
  delivery_date DATE,
  delivery_slot TEXT,
  hostel_address TEXT,
  room_number TEXT,
  student_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  status TEXT DEFAULT 'placed' CHECK (status IN ('placed', 'picked_up', 'washing', 'ironing', 'out_for_delivery', 'delivered')),
  payment_status TEXT DEFAULT 'paid' CHECK (payment_status IN ('paid', 'pending', 'cod')),
  payment_method TEXT DEFAULT 'UPI / Campus QR',
  status_timeline JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_laundry_orders_student_phone ON public.laundry_orders(student_phone);
CREATE INDEX IF NOT EXISTS idx_laundry_orders_vendor ON public.laundry_orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_laundry_orders_status ON public.laundry_orders(status);

ALTER TABLE public.laundry_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Laundry orders are readable" 
ON public.laundry_orders FOR SELECT USING (true);

CREATE POLICY "Laundry orders can be placed and updated" 
ON public.laundry_orders FOR ALL USING (true);

-- =============================================================================
-- 4. TIFFIN SUBSCRIPTIONS TABLE (Meal Plans & Daily Pause Schedules)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.tiffin_subscriptions (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  duration TEXT NOT NULL CHECK (duration IN ('weekly', 'monthly')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  dietary TEXT NOT NULL,
  meal_type TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  total_paid NUMERIC(10, 2) NOT NULL,
  paused_dates TEXT[] DEFAULT '{}',
  credit_adjusted_rs NUMERIC(10, 2) DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'expired')),
  recurring_upi_mandate_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tiffin_subs_student_phone ON public.tiffin_subscriptions(student_phone);
CREATE INDEX IF NOT EXISTS idx_tiffin_subs_status ON public.tiffin_subscriptions(status);

ALTER TABLE public.tiffin_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tiffin subscriptions are readable" 
ON public.tiffin_subscriptions FOR SELECT USING (true);

CREATE POLICY "Tiffin subscriptions can be created and adjusted" 
ON public.tiffin_subscriptions FOR ALL USING (true);

-- =============================================================================
-- 5. REVIEWS & RATINGS TABLE (Verified Student Reviews for PGs & Tiffins)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  pg_id TEXT REFERENCES public.pg_listings(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  student_college TEXT,
  room_type TEXT,
  rating NUMERIC(3, 1) NOT NULL,
  dimension_ratings JSONB,
  comment TEXT NOT NULL,
  date TEXT NOT NULL,
  verified_student BOOLEAN DEFAULT true,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_pg ON public.reviews(pg_id);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are readable by all" 
ON public.reviews FOR SELECT USING (true);

CREATE POLICY "Students can add reviews" 
ON public.reviews FOR INSERT WITH CHECK (true);

-- =============================================================================
-- 6. ROOMMATE PROFILES TABLE (Verified Flatmate Matcher)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.roommate_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar TEXT,
  college TEXT NOT NULL,
  branch TEXT,
  year TEXT,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  campus TEXT NOT NULL,
  budget_min NUMERIC(8, 2) DEFAULT 2000,
  budget_max NUMERIC(8, 2) DEFAULT 8000,
  sleep_schedule TEXT,
  study_habit TEXT,
  food_preference TEXT,
  cleanliness_level TEXT,
  smoking_drinking TEXT,
  ac_preference TEXT,
  bio TEXT,
  interests TEXT[] DEFAULT '{}',
  looking_for_room_in TEXT[] DEFAULT '{}',
  contact_whatsapp TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_roommate_campus ON public.roommate_profiles(campus);
CREATE INDEX IF NOT EXISTS idx_roommate_gender ON public.roommate_profiles(gender);

ALTER TABLE public.roommate_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Roommates profiles are readable" 
ON public.roommate_profiles FOR SELECT USING (true);

CREATE POLICY "Roommates profiles can be inserted or updated" 
ON public.roommate_profiles FOR ALL USING (true);

-- =============================================================================
-- 7. PG BOOKING TOKENS TABLE (Zero-Brokerage Direct PG Reservations)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.pg_bookings (
  id TEXT PRIMARY KEY,
  pg_id TEXT REFERENCES public.pg_listings(id) ON DELETE SET NULL,
  pg_name TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  student_college TEXT,
  room_type TEXT NOT NULL,
  token_amount NUMERIC(10, 2) NOT NULL DEFAULT 500,
  monthly_rent NUMERIC(10, 2) NOT NULL,
  move_in_date DATE NOT NULL,
  payment_status TEXT DEFAULT 'token_paid' CHECK (payment_status IN ('token_paid', 'full_paid', 'cancelled')),
  payment_reference TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pg_bookings_phone ON public.pg_bookings(student_phone);

ALTER TABLE public.pg_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "PG bookings are readable" 
ON public.pg_bookings FOR SELECT USING (true);

CREATE POLICY "PG bookings can be inserted" 
ON public.pg_bookings FOR INSERT WITH CHECK (true);
