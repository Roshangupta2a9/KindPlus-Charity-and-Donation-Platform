import React, { useState } from 'react';
import {
  Shirt,
  Sparkles,
  Layers,
  Clock,
  MapPin,
  CheckCircle2,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  Zap,
  Tag,
  ArrowRight,
  History,
  Package,
} from 'lucide-react';
import {
  LaundryVendor,
  LaundryItemRate,
  LaundryOrder,
  CampusLocation,
  LaundryServiceType,
} from '../types';
import { MOCK_LAUNDRY_VENDORS, LAUNDRY_ITEM_RATES } from '../data/mockData';

interface LaundryHubProps {
  selectedCampus: CampusLocation;
  activeOrders: LaundryOrder[];
  onPlaceLaundryOrder: (orderData: Partial<LaundryOrder>) => void;
}

export const LaundryHub: React.FC<LaundryHubProps> = ({
  selectedCampus,
  activeOrders,
  onPlaceLaundryOrder,
}) => {
  const [orderMode, setOrderMode] = useState<'by_kg' | 'by_item'>('by_kg');
  const [selectedService, setSelectedService] = useState<LaundryServiceType>('kg_wash_iron');
  const [weightKg, setWeightKg] = useState<number>(5.0);
  const [itemQuantities, setItemQuantities] = useState<
    Record<string, { qty: number; mode: 'wash_iron' | 'dry_clean' }>
  >({});
  const [selectedSlot, setSelectedSlot] = useState<string>('07:30 AM - 09:30 AM (Before Class)');
  const [hostelAddress, setHostelAddress] = useState('Hudson Lane, Cambridge House PG');
  const [roomNumber, setRoomNumber] = useState('204');
  const [studentName, setStudentName] = useState('Aarav Singhal');
  const [studentPhone, setStudentPhone] = useState('+91 98110 00111');

  // Vendor for the selected campus
  const currentVendor =
    MOCK_LAUNDRY_VENDORS.find((v) => v.campus === selectedCampus) || MOCK_LAUNDRY_VENDORS[0];

  // Pricing calculations
  const calculateTotal = () => {
    if (orderMode === 'by_kg') {
      const rate =
        selectedService === 'kg_wash_fold'
          ? currentVendor.pricePerKgWashFold
          : currentVendor.pricePerKgWashIron;
      return Math.round(weightKg * rate);
    } else {
      let sum = 0;
      (
        Object.entries(itemQuantities) as [
          string,
          { qty: number; mode: 'wash_iron' | 'dry_clean' }
        ][]
      ).forEach(([itemId, data]) => {
        if (data.qty > 0) {
          const item = LAUNDRY_ITEM_RATES.find((i) => i.id === itemId);
          if (item) {
            const unitPrice =
              data.mode === 'dry_clean' ? item.dryCleanPrice : item.washAndIronPrice;
            sum += unitPrice * data.qty;
          }
        }
      });
      return sum;
    }
  };

  const totalAmount = calculateTotal();

  const handleUpdateItemQty = (id: string, delta: number, mode: 'wash_iron' | 'dry_clean') => {
    setItemQuantities((prev) => {
      const current = prev[id] || { qty: 0, mode };
      const newQty = Math.max(0, current.qty + delta);
      return {
        ...prev,
        [id]: { qty: newQty, mode: current.mode || mode },
      };
    });
  };

  const handleToggleItemMode = (id: string) => {
    setItemQuantities((prev) => {
      const current = prev[id] || { qty: 1, mode: 'wash_iron' };
      return {
        ...prev,
        [id]: {
          ...current,
          mode: current.mode === 'wash_iron' ? 'dry_clean' : 'wash_iron',
        },
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalAmount <= 0) return;

    const itemizedList =
      orderMode === 'by_item'
        ? (
            Object.entries(itemQuantities) as [
              string,
              { qty: number; mode: 'wash_iron' | 'dry_clean' }
            ][]
          )
            .filter(([_, d]) => d.qty > 0)
            .map(([id, d]) => {
              const item = LAUNDRY_ITEM_RATES.find((i) => i.id === id)!;
              const unitPrice = d.mode === 'dry_clean' ? item.dryCleanPrice : item.washAndIronPrice;
              return {
                itemName: `${item.name} (${d.mode === 'dry_clean' ? 'Dry Clean' : 'Wash & Iron'})`,
                qty: d.qty,
                unitPrice,
              };
            })
        : undefined;

    const orderData: Partial<LaundryOrder> = {
      vendorId: currentVendor.id,
      vendorName: currentVendor.name,
      serviceType: selectedService,
      weightKg: orderMode === 'by_kg' ? weightKg : undefined,
      itemizedList,
      pickupDate: new Date().toISOString().split('T')[0],
      pickupSlot: selectedSlot,
      deliveryDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      deliverySlot: '06:00 PM - 08:30 PM (Evening Return)',
      hostelAddress,
      roomNumber,
      studentName,
      studentPhone,
      totalAmount,
    };

    onPlaceLaundryOrder(orderData);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-950/80 via-slate-900/90 to-cyan-950/80 border border-teal-800/60 text-white rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-teal-500/20 text-teal-300 border border-teal-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Doorstep Hostel Pickup
              </span>
              <span className="text-xs text-teal-300 font-mono">Hub: {currentVendor.name}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight font-['Outfit'] text-white">
              Campus Laundry & Dry Clean Hub
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Doorstep pickup directly from your hostel room door. 24-hour turnaround with anti-bacterial steam pressing and item-level tracking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950/80 border border-teal-500/30 p-3.5 rounded-2xl text-center shadow-lg">
              <span className="text-[10px] text-teal-400 font-bold block uppercase tracking-wider">KG Wash & Iron</span>
              <span className="text-xl font-black text-amber-400 font-mono">₹{currentVendor.pricePerKgWashIron}</span>
              <span className="text-[10px] text-slate-400">/kg</span>
            </div>
            <div className="bg-slate-950/80 border border-teal-500/30 p-3.5 rounded-2xl text-center shadow-lg">
              <span className="text-[10px] text-teal-400 font-bold block uppercase tracking-wider">Wash & Fold</span>
              <span className="text-xl font-black text-emerald-400 font-mono">₹{currentVendor.pricePerKgWashFold}</span>
              <span className="text-[10px] text-slate-400">/kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Orders Live Stepper Tracker Banner if any exist */}
      {activeOrders.length > 0 && (
        <div className="bg-slate-900/90 rounded-2xl border border-teal-500/30 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping"></span>
              <h3 className="font-extrabold text-sm text-white font-['Outfit']">Live Active Laundry Status</h3>
            </div>
            <span className="text-xs font-mono font-bold text-teal-300 bg-teal-950/60 px-2.5 py-1 rounded-lg border border-teal-800/40">
              Order #{activeOrders[0].orderNumber}
            </span>
          </div>

          {/* 5-Step Status Stepper */}
          <div className="grid grid-cols-5 gap-1 pt-2">
            {[
              { id: 'placed', label: 'Order Placed' },
              { id: 'picked_up', label: 'Picked Up' },
              { id: 'washing', label: 'In Washer' },
              { id: 'ironing', label: 'Steam Iron' },
              { id: 'delivered', label: 'Delivered' },
            ].map((step, idx) => {
              const currentStatus = activeOrders[0].status;
              const stepRank: Record<string, number> = {
                placed: 1,
                picked_up: 2,
                washing: 3,
                ironing: 4,
                out_for_delivery: 4,
                delivered: 5,
              };
              const isPastOrCurrent = (stepRank[currentStatus] || 1) >= idx + 1;
              const isCurrent = (stepRank[currentStatus] || 1) === idx + 1;

              return (
                <div key={step.id} className="flex flex-col items-center text-center space-y-1.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                      isCurrent
                        ? 'bg-teal-500 text-slate-950 ring-4 ring-teal-500/20 shadow-lg shadow-teal-500/30'
                        : isPastOrCurrent
                        ? 'bg-teal-950 text-teal-300 border border-teal-500/50'
                        : 'bg-slate-950 text-slate-600 border border-slate-800'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      isCurrent ? 'text-teal-300 font-extrabold' : isPastOrCurrent ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Delivery OTP Card */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-teal-400" />
              <span className="text-slate-300">
                Delivery Agent will verify OTP upon handing over fresh clothes:
              </span>
            </div>
            <div className="bg-teal-950/80 border border-teal-500/50 px-3.5 py-1 rounded-xl font-mono font-black text-sm text-teal-300">
              OTP: 8842
            </div>
          </div>
        </div>
      )}

      {/* Main Order Customizer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Mode Selector & Items / Weight */}
        <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-800/90 shadow-xl space-y-5">
          {/* Mode Switcher: By KG vs Itemized */}
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-2">Select Ordering Mode:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOrderMode('by_kg')}
                className={`p-3.5 rounded-xl border-2 text-left text-xs transition-all ${
                  orderMode === 'by_kg'
                    ? 'border-teal-500 bg-teal-950/40 text-white shadow-lg shadow-teal-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="font-extrabold flex items-center gap-2 text-slate-200">
                  <Layers className="w-4 h-4 text-teal-400" />
                  <span>By KG (College Daily Wear)</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Best for regular clothes, t-shirts, towels & jeans</p>
              </button>

              <button
                type="button"
                onClick={() => setOrderMode('by_item')}
                className={`p-3.5 rounded-xl border-2 text-left text-xs transition-all ${
                  orderMode === 'by_item'
                    ? 'border-teal-500 bg-teal-950/40 text-white shadow-lg shadow-teal-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="font-extrabold flex items-center gap-2 text-slate-200">
                  <Shirt className="w-4 h-4 text-teal-400" />
                  <span>Itemized / Dry Cleaning</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Blazers, Lab Coats, Quilts, Blankets & Traditional Wear</p>
              </button>
            </div>
          </div>

          {/* MODE 1: BY KG */}
          {orderMode === 'by_kg' ? (
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-2">Service Type:</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedService('kg_wash_iron')}
                    className={`p-3 rounded-xl border font-bold text-left transition-all ${
                      selectedService === 'kg_wash_iron'
                        ? 'border-teal-500 bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <span className="block font-black">Wash & Steam Press</span>
                    <span className="block text-[11px] font-medium opacity-90">
                      ₹{currentVendor.pricePerKgWashIron}/kg • Crisp hanger finish
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedService('kg_wash_fold')}
                    className={`p-3 rounded-xl border font-bold text-left transition-all ${
                      selectedService === 'kg_wash_fold'
                        ? 'border-teal-500 bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <span className="block font-black">Wash & Fold</span>
                    <span className="block text-[11px] font-medium opacity-90">
                      ₹{currentVendor.pricePerKgWashFold}/kg • Tumble dried & packed
                    </span>
                  </button>
                </div>
              </div>

              {/* Weight Stepper */}
              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-300">Estimated Bag Weight</span>
                  <span className="text-xl font-black text-teal-400 font-mono">{weightKg} KG</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setWeightKg((prev) => Math.max(1, Number((prev - 0.5).toFixed(1))))}
                    className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-white hover:bg-slate-800 shadow-sm"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min={2}
                    max={15}
                    step={0.5}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="flex-1 accent-teal-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setWeightKg((prev) => Math.min(25, Number((prev + 0.5).toFixed(1))))}
                    className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-white hover:bg-slate-800 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span>~10-12 Clothes (3 KG)</span>
                  <span>~18-20 Clothes (5 KG)</span>
                  <span>Heavy Bag (10+ KG)</span>
                </div>
              </div>
            </div>
          ) : (
            /* MODE 2: ITEMIZED SELECTION */
            <div className="space-y-3 pt-2 max-h-96 overflow-y-auto pr-1">
              <label className="block text-xs font-bold text-slate-200">Add Individual Items:</label>
              {LAUNDRY_ITEM_RATES.map((item) => {
                const itemState = itemQuantities[item.id] || { qty: 0, mode: 'wash_iron' };
                const price =
                  itemState.mode === 'dry_clean' ? item.dryCleanPrice : item.washAndIronPrice;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60 hover:bg-slate-950 text-xs transition-colors"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-white">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleItemMode(item.id)}
                          className={`text-[10px] font-black px-2 py-0.5 rounded transition-all ${
                            itemState.mode === 'dry_clean'
                              ? 'bg-purple-950 border border-purple-800 text-purple-300'
                              : 'bg-teal-950 border border-teal-800 text-teal-300'
                          }`}
                        >
                          {itemState.mode === 'dry_clean' ? 'Dry Clean' : 'Wash & Iron'} (₹{price})
                        </button>
                        <span className="text-[10px] text-slate-500">Click to toggle</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateItemQty(item.id, -1, itemState.mode)}
                        className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-slate-300 hover:bg-slate-800"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-black text-white font-mono">{itemState.qty}</span>
                      <button
                        type="button"
                        onClick={() => handleUpdateItemQty(item.id, 1, itemState.mode)}
                        className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-slate-300 hover:bg-slate-800"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Pickup Slot, Address & Summary Checkout */}
        <div className="lg:col-span-5 bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-800/90 shadow-xl space-y-4">
          <h3 className="font-extrabold text-sm text-white flex items-center gap-2 font-['Outfit']">
            <Clock className="w-4 h-4 text-teal-400" />
            <span>Hostel Pickup & Delivery Details</span>
          </h3>

          {/* Pickup Slot Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Campus Pickup Window:</label>
            <div className="space-y-1.5">
              {currentVendor.pickupSlots.map((slot, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium transition-all ${
                    selectedSlot === slot
                      ? 'border-teal-500 bg-teal-950/50 text-teal-300 font-bold ring-1 ring-teal-500/50'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Address Fields */}
          <div className="space-y-2.5 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">PG / Hostel Address</label>
              <input
                type="text"
                value={hostelAddress}
                onChange={(e) => setHostelAddress(e.target.value)}
                placeholder="e.g. Stanza Living Cambridge House"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700/80 focus:border-teal-500 outline-none bg-slate-950/80 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Room / Bed No.</label>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. Room 204"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700/80 focus:border-teal-500 outline-none bg-slate-950/80 text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Mobile Number</label>
                <input
                  type="text"
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="+91 98110..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700/80 focus:border-teal-500 outline-none bg-slate-950/80 text-white"
                />
              </div>
            </div>
          </div>

          {/* Price Breakdown Card */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Service Subtotal:</span>
              <span className="font-bold text-slate-200 font-mono">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Hostel Doorstep Pickup:</span>
              <span className="font-bold text-emerald-400">FREE</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Anti-bacterial Sanitization:</span>
              <span className="font-bold text-emerald-400">INCLUDED</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline font-bold text-white">
              <span>Total Payable:</span>
              <span className="text-xl font-black text-teal-400 font-mono">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Book Pickup Button */}
          <button
            onClick={handleSubmit}
            disabled={totalAmount <= 0}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-teal-500/25 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <span>Proceed to Pay & Confirm Pickup (₹{totalAmount.toLocaleString('en-IN')})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
