import React, { useState } from 'react';
import {
  X,
  Home,
  UtensilsCrossed,
  Shirt,
  Download,
  CreditCard,
  CheckCircle2,
  Clock,
  PauseCircle,
  Truck,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  LaundryOrder,
  TiffinSubscription,
  PaymentTransaction,
  PGListing,
} from '../types';

interface MyBookingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  laundryOrders: LaundryOrder[];
  tiffinSubscriptions: TiffinSubscription[];
  paymentTransactions: PaymentTransaction[];
  onTogglePauseDate: (subscriptionId: string, dateStr: string) => void;
}

export const MyBookingsDrawer: React.FC<MyBookingsDrawerProps> = ({
  isOpen,
  onClose,
  laundryOrders,
  tiffinSubscriptions,
  paymentTransactions,
  onTogglePauseDate,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'tiffin' | 'laundry' | 'payments'>('all');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="bg-slate-950/90 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base font-['Outfit'] text-white">My Campus Utilities</h3>
              <p className="text-[11px] text-slate-400">Manage Active Subscriptions, Laundry & Payments</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Filters */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 text-xs font-semibold px-4 pt-2 overflow-x-auto">
          {[
            { id: 'all', label: 'All Activities' },
            { id: 'tiffin', label: `Tiffin (${tiffinSubscriptions.length})` },
            { id: 'laundry', label: `Laundry (${laundryOrders.length})` },
            { id: 'payments', label: `Invoices (${paymentTransactions.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2.5 border-b-2 whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-400 font-black bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Drawer Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 bg-slate-900/60">
          {/* TIFFIN SECTION */}
          {(activeTab === 'all' || activeTab === 'tiffin') && tiffinSubscriptions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <UtensilsCrossed className="w-4 h-4 text-amber-400" />
                  <span>Active Tiffin Subscriptions</span>
                </span>
              </div>

              {tiffinSubscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-sm text-white font-['Outfit']">{sub.planName}</h4>
                      <p className="text-slate-400 text-[11px]">{sub.vendorName}</p>
                    </div>
                    <span className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-black px-2.5 py-0.5 rounded-full text-[10px] font-mono">
                      {sub.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-slate-300 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Active Duration</span>
                      <span className="font-bold text-slate-200">{sub.startDate} to {sub.endDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Rollover Credit</span>
                      <span className="font-black text-emerald-400 font-mono">₹{sub.creditAdjustedRs}</span>
                    </div>
                  </div>

                  {/* Pause Dates Pills */}
                  {sub.pausedDates.length > 0 && (
                    <div>
                      <span className="font-bold text-slate-300 text-[11px] block mb-1">
                        Paused Days ({sub.pausedDates.length} days credited):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {sub.pausedDates.map((d) => (
                          <span
                            key={d}
                            className="bg-rose-950/80 text-rose-300 border border-rose-700/60 px-2 py-0.5 rounded-md text-[10px] font-bold font-mono"
                          >
                            {d} (Paused)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* LAUNDRY SECTION */}
          {(activeTab === 'all' || activeTab === 'laundry') && laundryOrders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <Shirt className="w-4 h-4 text-teal-400" />
                  <span>Hostel Doorstep Laundry Orders</span>
                </span>
              </div>

              {laundryOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-sm text-white font-['Outfit']">{ord.vendorName}</h4>
                        <span className="font-mono text-teal-400 text-[10px]">#{ord.orderNumber}</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        {ord.weightKg ? `${ord.weightKg} KG Wash & Iron` : `${ord.itemizedList?.length} Itemized Pieces`}
                      </p>
                    </div>
                    <span className="bg-teal-950/80 border border-teal-500/40 text-teal-300 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase font-mono">
                      {ord.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-slate-300 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Pickup Slot</span>
                      <span className="font-bold text-slate-200">{ord.pickupSlot}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Delivery Room</span>
                      <span className="font-bold text-slate-200">{ord.roomNumber}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                    <span className="text-slate-400 font-mono">Amount Paid: ₹{ord.totalAmount}</span>
                    <span className="font-mono font-black text-teal-300 bg-teal-950/80 px-2.5 py-0.5 rounded-md border border-teal-500/40 text-[11px]">
                      Delivery OTP: 8842
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PAYMENT TRANSACTIONS SECTION */}
          {(activeTab === 'all' || activeTab === 'payments') && paymentTransactions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Payment History & GST Receipts</span>
                </span>
              </div>

              {paymentTransactions.map((txn) => (
                <div
                  key={txn.id}
                  className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-2.5 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-extrabold text-white block">{txn.title}</span>
                      <span className="font-mono text-slate-400 text-[10px]">{txn.transactionRef}</span>
                    </div>
                    <span className="font-black text-emerald-400 text-sm font-mono">
                      ₹{txn.amount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>{txn.paymentProvider}</span>
                    <span className="font-mono">
                      {new Date(txn.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {txn.mandateDetails && (
                    <div className="text-[10px] bg-purple-950/80 text-purple-300 p-2 rounded-xl border border-purple-800/50 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-purple-400" />
                      <span>Recurring UPI Autopay Active (Next debit: {txn.mandateDetails.nextDebitDate})</span>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      const receiptContent = `CAMPUSNEST STUDENT RECEIPT\n--------------------------------\nTxn Ref: ${txn.transactionRef}\nItem: ${txn.title}\nAmount: INR ${txn.amount}\nMode: ${txn.paymentProvider}\nDate: ${txn.date}\nStatus: SUCCESS\nGSTIN: 07AAACN1234F1Z8\n--------------------------------\nThank you for choosing CampusNest!`;
                      const blob = new Blob([receiptContent], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `CampusNest_Receipt_${txn.transactionRef}.txt`;
                      a.click();
                    }}
                    className="w-full py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download GST Invoice</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
