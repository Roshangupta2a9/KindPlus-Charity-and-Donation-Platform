import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  MapPin,
  ShieldCheck,
  Phone,
  MessageSquare,
  Sparkles,
  Wifi,
  Wind,
  CheckCircle2,
  Calendar,
  Eye,
  FileText,
  UserCheck,
  Users,
  Compass,
  Zap,
  Star,
  Building,
} from 'lucide-react';
import { PGListing, CampusLocation, GenderCategory, RoomSharingType, RoomOption } from '../types';
import { RoommateMatcher } from './RoommateMatcher';

interface PgFinderProps {
  listings: PGListing[];
  selectedCampus: CampusLocation;
  onBookPg: (pg: PGListing, roomOption: RoomOption, isVisitOrAdvance: 'visit' | 'advance') => void;
  onAnalyzeLease: (leaseText: string, pgName: string) => void;
  onViewReviews: (pg: PGListing) => void;
}

export const PgFinder: React.FC<PgFinderProps> = ({
  listings,
  selectedCampus,
  onBookPg,
  onAnalyzeLease,
  onViewReviews,
}) => {
  const [subView, setSubView] = useState<'pg_listings' | 'roommates'>('pg_listings');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<GenderCategory | 'all'>('all');
  const [selectedSharing, setSelectedSharing] = useState<RoomSharingType | 'all'>('all');
  const [acOnly, setAcOnly] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number>(5);
  const [maxBudget, setMaxBudget] = useState<number>(20000);
  const [selectedPgForDetails, setSelectedPgForDetails] = useState<PGListing | null>(null);
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(0);

  // Filter listings
  const filteredListings = listings.filter((pg) => {
    // Campus matching
    if (pg.campus !== selectedCampus) return false;

    // Search
    if (
      searchQuery &&
      !pg.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !pg.address.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !pg.nearestMetroOrLandmark.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    // Gender
    if (selectedGender !== 'all' && pg.gender !== selectedGender) return false;

    // Distance
    if (pg.distanceToCollegeKm > maxDistance) return false;

    // Price
    if (pg.priceStart > maxBudget) return false;

    // Sharing type
    if (selectedSharing !== 'all') {
      const hasSharing = pg.roomOptions.some((r) => r.type === selectedSharing);
      if (!hasSharing) return false;
    }

    // AC only
    if (acOnly) {
      const hasAc = pg.roomOptions.some((r) => r.acAvailable);
      if (!hasAc) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Sub-view switcher: PG Listings vs Roommate Compatibility Matcher */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubView('pg_listings')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              subView === 'pg_listings'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Verified PGs & Hostels</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                subView === 'pg_listings'
                  ? 'bg-slate-950/30 text-slate-950 font-black'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {filteredListings.length}
            </span>
          </button>
          <button
            onClick={() => setSubView('roommates')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              subView === 'roommates'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/25'
                : 'bg-purple-950/40 text-purple-300 hover:bg-purple-900/40 border border-purple-800/50'
            }`}
          >
            <Users className="w-4 h-4 text-purple-400" />
            <span>Roommate Matcher (AI)</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-400/20 text-purple-200 border border-purple-400/40 font-black">
              AI MATCH
            </span>
          </button>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2 bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-slate-300">100% Aadhaar-Verified Landlords • Zero Brokerage Guarantee</span>
        </div>
      </div>

      {subView === 'roommates' ? (
        <RoommateMatcher selectedCampus={selectedCampus} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-5 bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-800/90 shadow-xl h-fit">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2 font-bold text-white text-sm">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                <span>Filters & Preferences</span>
              </div>
              <button
                onClick={() => {
                  setSelectedGender('all');
                  setSelectedSharing('all');
                  setAcOnly(false);
                  setMaxDistance(5);
                  setMaxBudget(25000);
                  setSearchQuery('');
                }}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
              >
                Reset
              </button>
            </div>

            {/* Search Input */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Search Landmark / Area</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. Hudson Lane, Metro..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-700/80 focus:border-emerald-500 outline-none bg-slate-950/80 text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Gender Category */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">Hostel / PG Type</label>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { id: 'all', label: 'All Types' },
                  { id: 'boys', label: 'Boys PG' },
                  { id: 'girls', label: 'Girls PG' },
                  { id: 'co_living', label: 'Co-Living' },
                ].map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setSelectedGender(g.id as any)}
                    className={`py-1.5 px-2 rounded-xl font-bold text-center transition-all ${
                      selectedGender === g.id
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Room Sharing Type */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">Room Sharing</label>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { id: 'all', label: 'Any Sharing' },
                  { id: 'single', label: 'Single Room' },
                  { id: 'double', label: 'Double (Twin)' },
                  { id: 'triple', label: 'Triple Sharing' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSharing(s.id as any)}
                    className={`py-1.5 px-2 rounded-xl font-bold text-center transition-all ${
                      selectedSharing === s.id
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Budget Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                <span>Max Monthly Rent</span>
                <span className="text-emerald-400 font-mono font-black">₹{maxBudget.toLocaleString('en-IN')}/mo</span>
              </div>
              <input
                type="range"
                min={5000}
                max={25000}
                step={500}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>₹5,000</span>
                <span>₹15,000</span>
                <span>₹25,000+</span>
              </div>
            </div>

            {/* Distance Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                <span>Distance to Campus</span>
                <span className="text-emerald-400 font-mono font-black">Within {maxDistance} km</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={8}
                step={0.5}
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>0.5 km (Walk)</span>
                <span>3 km</span>
                <span>8 km</span>
              </div>
            </div>

            {/* AC Filter Toggle */}
            <div className="pt-3 border-t border-slate-800/80">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-200">
                <input
                  type="checkbox"
                  checked={acOnly}
                  onChange={(e) => setAcOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                />
                <Wind className="w-4 h-4 text-cyan-400" />
                <span>Air Conditioned (AC) Only</span>
              </label>
            </div>
          </div>

          {/* Listings Cards Grid */}
          <div className="lg:col-span-3 space-y-4">
            {filteredListings.length === 0 ? (
              <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <Search className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-white">No PGs Match Your Current Filter</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Try adjusting your budget or distance slider, or select a nearby area in {selectedCampus}.
                </p>
              </div>
            ) : (
              filteredListings.map((pg) => {
                const waLink = `https://wa.me/${pg.owner.whatsapp}?text=${encodeURIComponent(
                  `Hi ${pg.owner.name}, I found your student PG "${pg.name}" on CampusNest. Is a bed currently available?`
                )}`;

                return (
                  <div
                    key={pg.id}
                    className="bg-slate-900/90 rounded-2xl border border-slate-800/90 hover:border-emerald-500/40 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-0 group"
                  >
                    {/* Left: Photo with Badges */}
                    <div className="md:col-span-4 relative h-52 md:h-full min-h-[230px] bg-slate-950 overflow-hidden">
                      <img
                        src={pg.photos[0]}
                        alt={pg.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/40"></div>

                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg shadow-md ${
                            pg.gender === 'girls'
                              ? 'bg-pink-600 text-white'
                              : pg.gender === 'boys'
                              ? 'bg-blue-600 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {pg.gender === 'co_living' ? 'Co-Living' : `${pg.gender} PG`}
                        </span>
                        {pg.featured && (
                          <span className="text-[10px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-lg shadow-md flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-slate-950" />
                            TOP RATED
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 bg-slate-950/85 backdrop-blur-md text-white p-2 rounded-xl text-[11px] flex items-center justify-between font-medium border border-slate-800/60">
                        <span className="flex items-center gap-1 text-slate-200">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{pg.distanceToCollegeKm} km to college</span>
                        </span>
                        <span className="text-amber-400 font-black flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400" />
                          {pg.ratings.overall}
                        </span>
                      </div>
                    </div>

                    {/* Right: Info & Pricing */}
                    <div className="md:col-span-8 p-5 flex flex-col justify-between space-y-4">
                      <div>
                        {/* Title & Verified Landlord */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-black text-lg text-white font-['Outfit'] group-hover:text-emerald-400 transition-colors">
                              {pg.name}
                            </h3>
                            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{pg.tagline}</p>
                          </div>
                          <div className="text-right shrink-0 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
                            <span className="text-[10px] text-slate-400 font-medium block">Starting from</span>
                            <span className="text-base font-black text-emerald-400 font-mono">
                              ₹{pg.priceStart.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] text-slate-400">/mo</span>
                          </div>
                        </div>

                        {/* Room Sharing Pills */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {pg.roomOptions.map((opt) => (
                            <span
                              key={opt.type}
                              className="text-[11px] font-semibold bg-slate-950/70 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-800 flex items-center gap-1.5"
                            >
                              <span>{opt.label}</span>
                              <span className="text-emerald-400 font-bold font-mono">
                                ₹{opt.monthlyRent.toLocaleString('en-IN')}
                              </span>
                            </span>
                          ))}
                        </div>

                        {/* Amenities Tags */}
                        <div className="flex flex-wrap gap-1.5 mt-3 text-[11px] font-medium">
                          {pg.amenities.slice(0, 4).map((amenity, idx) => (
                            <span
                              key={idx}
                              className="bg-emerald-950/50 text-emerald-300 border border-emerald-800/40 px-2 py-0.5 rounded-lg flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{amenity}</span>
                            </span>
                          ))}
                          {pg.amenities.length > 4 && (
                            <span className="bg-slate-800/80 text-slate-400 px-2 py-0.5 rounded-lg">
                              +{pg.amenities.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Landlord Verified Card & Action Buttons */}
                      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-xs">
                            {pg.owner.name.charAt(0)}
                          </div>
                          <div className="text-xs">
                            <div className="font-bold text-slate-200 flex items-center gap-1">
                              <span>{pg.owner.name}</span>
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" title="Aadhaar Verified Owner" />
                            </div>
                            <span className="text-[10px] text-slate-400">
                              Replies in ~{pg.owner.responseTimeMinutes} mins
                            </span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center flex-wrap gap-2">
                          {/* AI Lease Explainer trigger */}
                          {pg.sampleLeaseText && (
                            <button
                              onClick={() => onAnalyzeLease(pg.sampleLeaseText!, pg.name)}
                              className="px-2.5 py-1.5 rounded-xl border border-purple-500/40 bg-purple-950/40 hover:bg-purple-900/50 text-purple-300 text-xs font-bold flex items-center gap-1.5 transition-all"
                              title="Scan rental contract with Gemini AI"
                            >
                              <FileText className="w-3.5 h-3.5 text-purple-400" />
                              <span>AI Lease Scan</span>
                            </button>
                          )}

                          {/* WhatsApp Owner */}
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-all"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                            <span>WhatsApp</span>
                          </a>

                          {/* View & Book */}
                          <button
                            onClick={() => {
                              setSelectedPgForDetails(pg);
                              setSelectedRoomIndex(0);
                            }}
                            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 text-xs font-black shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                          >
                            View & Book
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* PG DETAILS & BOOKING MODAL */}
      {selectedPgForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <h3 className="font-extrabold text-lg leading-tight font-['Outfit'] text-white">
                  {selectedPgForDetails.name}
                </h3>
                <p className="text-xs text-slate-400">{selectedPgForDetails.address}</p>
              </div>
              <button
                onClick={() => setSelectedPgForDetails(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Photo gallery preview */}
              <div className="grid grid-cols-3 gap-2 h-36">
                {selectedPgForDetails.photos.slice(0, 3).map((photo, i) => (
                  <img
                    key={i}
                    src={photo}
                    alt="Room"
                    className="w-full h-full object-cover rounded-xl border border-slate-800"
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>

              {/* Room Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-2">Select Room Sharing Option:</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedPgForDetails.roomOptions.map((opt, idx) => (
                    <div
                      key={opt.type}
                      onClick={() => setSelectedRoomIndex(idx)}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedRoomIndex === idx
                          ? 'border-emerald-500 bg-emerald-950/40 shadow-lg shadow-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-xs text-white">{opt.label}</span>
                        <span className="text-sm font-black text-emerald-400 font-mono">
                          ₹{opt.monthlyRent.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Deposit: ₹{opt.securityDeposit.toLocaleString('en-IN')} • {opt.availableBeds} beds left
                      </div>
                      <div className="flex gap-2 mt-2 text-[10px] text-slate-300 font-medium">
                        {opt.acAvailable && (
                          <span className="bg-sky-950/80 border border-sky-800/60 text-sky-300 px-1.5 py-0.5 rounded">
                            AC Room
                          </span>
                        )}
                        {opt.attachedBathroom && (
                          <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">Attached Bath</span>
                        )}
                        {opt.balcony && (
                          <span className="bg-emerald-950 border border-emerald-800 text-emerald-300 px-1.5 py-0.5 rounded">
                            Balcony
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PG House Rules & Curfew */}
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                <h4 className="font-bold text-slate-200">Hostel / PG Resident Guidelines</h4>
                <div className="grid grid-cols-2 gap-2 text-slate-400">
                  <div>
                    <span className="text-slate-500">Gate Curfew:</span>{' '}
                    <span className="font-bold text-slate-200">{selectedPgForDetails.rules.gateClosingTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Guest Policy:</span>{' '}
                    <span className="font-bold text-slate-200">{selectedPgForDetails.rules.guestPolicy}</span>
                  </div>
                </div>
              </div>

              {/* Reviews Summary Link */}
              <div className="flex items-center justify-between p-3 bg-amber-950/40 rounded-xl border border-amber-800/40 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-black text-amber-400">★ {selectedPgForDetails.ratings.overall}/5</span>
                  <span className="text-amber-200">
                    ({selectedPgForDetails.reviewCount} verified student reviews)
                  </span>
                </div>
                <button
                  onClick={() => onViewReviews(selectedPgForDetails)}
                  className="font-bold text-emerald-400 hover:text-emerald-300 underline"
                >
                  Read AI Review Summary →
                </button>
              </div>

              {/* Booking Actions */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    const room = selectedPgForDetails.roomOptions[selectedRoomIndex];
                    onBookPg(selectedPgForDetails, room, 'visit');
                    setSelectedPgForDetails(null);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 font-bold text-xs text-white flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>Schedule Free Physical Visit</span>
                </button>
                <button
                  onClick={() => {
                    const room = selectedPgForDetails.roomOptions[selectedRoomIndex];
                    onBookPg(selectedPgForDetails, room, 'advance');
                    setSelectedPgForDetails(null);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Pay Token Advance (₹1,000 via UPI)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
