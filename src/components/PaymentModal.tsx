import React, { useState, useEffect } from 'react';
import {
  X,
  QrCode,
  Smartphone,
  CreditCard,
  Building2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Download,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PaymentMethodType, PaymentTransaction } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  amount: number;
  serviceType: 'pg_booking' | 'laundry_order' | 'tiffin_sub';
  isRecurringMandate?: boolean;
  mandateCycleDesc?: string;
  onSuccess: (payment: PaymentTransaction) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  title,
  amount,
  serviceType,
  isRecurringMandate = false,
  mandateCycleDesc = 'Monthly on 5th',
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<PaymentMethodType>(
    isRecurringMandate ? 'upi_mandate' : 'upi_qr'
  );
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'bhim' | 'cred'>('gpay');
  const [upiIdInput, setUpiIdInput] = useState('');
  const [upiIdValid, setUpiIdValid] = useState<boolean | null>(null);
  const [selectedBank, setSelectedBank] = useState('sbi');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [completedTxn, setCompletedTxn] = useState<PaymentTransaction | null>(null);
  const [qrTimer, setQrTimer] = useState(240); // 4 minutes
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setIsSuccess(false);
      setIsProcessing(false);
      setOtpStep(false);
      setCompletedTxn(null);
      setQrTimer(240);
      if (isRecurringMandate) {
        setActiveTab('upi_mandate');
      }
    }
  }, [isOpen, isRecurringMandate]);

  // QR Timer countdown
  useEffect(() => {
    if (!isOpen || isSuccess || qrTimer <= 0) return;
    const interval = setInterval(() => {
      setQrTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, isSuccess, qrTimer]);

  if (!isOpen) return null;

  const validateUpiId = (id: string) => {
    const isValid = /^[a-zA-Z0-9.\-_]{2,49}@[a-zA-Z]{2,}$/.test(id.trim());
    setUpiIdValid(isValid);
    return isValid;
  };

  const handleSimulatePayment = (paymentProvider: string, method: PaymentMethodType) => {
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const txnRef = `CN-TXN-${Math.floor(1000000 + Math.random() * 9000000)}`;
      const newTxn: PaymentTransaction = {
        id: `txn-${Date.now()}`,
        transactionRef: txnRef,
        serviceType,
        title,
        amount,
        method,
        paymentProvider,
        upiId: upiIdInput || undefined,
        status: 'success',
        date: new Date().toISOString(),
        mandateDetails: isRecurringMandate
          ? {
              mandateId: `MNDT-CN-${Math.floor(100000 + Math.random() * 900000)}`,
              monthlyLimit: amount * 1.2,
              nextDebitDate: '2026-09-05',
              active: true,
            }
          : undefined,
      };

      setCompletedTxn(newTxn);
      setIsSuccess(true);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
      onSuccess(newTxn);
    }, 1800);
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpStep) {
      setOtpStep(true);
    } else {
      handleSimulatePayment(
        `Card (•••• ${cardNumber.replace(/\s/g, '').slice(-4) || '4242'})`,
        'cards'
      );
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-emerald-950/70 to-slate-950 border-b border-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/30 shadow-inner">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base leading-tight font-['Outfit'] text-white">CampusNest Secure Pay</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  NPCI & RBI Compliant
                </span>
              </div>
              <p className="text-xs text-slate-400">Simulated Indian Student Payment Gateway</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Summary Bar */}
        <div className="bg-slate-950/80 border-b border-slate-800 px-6 py-3.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Paying For</span>
            <div className="text-xs sm:text-sm font-bold text-slate-200 line-clamp-1">{title}</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Amount Due</span>
            <div className="text-xl font-black text-emerald-400 font-mono">₹{amount.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {isSuccess && completedTxn ? (
          /* SUCCESS SCREEN */
          <div className="p-8 flex flex-col items-center text-center space-y-5 overflow-y-auto bg-slate-900/90">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h4 className="text-2xl font-black font-['Outfit'] text-white">Payment Successful!</h4>
              <p className="text-xs text-slate-400 mt-1">
                Transaction ID:{' '}
                <span className="font-mono font-bold text-emerald-400">{completedTxn.transactionRef}</span>
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-left space-y-2.5 text-xs text-slate-300">
              <div className="flex justify-between pb-2 border-b border-slate-800">
                <span className="font-medium text-slate-500">Service:</span>
                <span className="font-bold text-white">{completedTxn.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-500">Amount Paid:</span>
                <span className="font-black text-emerald-400 text-sm font-mono">₹{completedTxn.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-500">Payment Mode:</span>
                <span className="font-semibold text-slate-200">{completedTxn.paymentProvider}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-500">Date & Time:</span>
                <span className="font-medium text-slate-300 font-mono">
                  {new Date(completedTxn.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              {completedTxn.mandateDetails && (
                <div className="pt-2 border-t border-slate-800 bg-emerald-950/30 -mx-4 -mb-4 p-3 rounded-b-2xl border-emerald-900/50">
                  <div className="flex items-center gap-1.5 text-emerald-300 font-bold mb-1">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Recurring UPI Autopay Active</span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-mono">
                    Mandate ID: <span>{completedTxn.mandateDetails.mandateId}</span> • Next cycle:{' '}
                    {completedTxn.mandateDetails.nextDebitDate}
                  </div>
                </div>
              )}
            </div>

            <div className="flex w-full gap-3">
              <button
                onClick={() => {
                  const receiptContent = `CAMPUSNEST STUDENT RECEIPT\n--------------------------------\nTxn Ref: ${completedTxn.transactionRef}\nItem: ${completedTxn.title}\nAmount: INR ${completedTxn.amount}\nMode: ${completedTxn.paymentProvider}\nDate: ${completedTxn.date}\nStatus: SUCCESS\nGSTIN: 07AAACN1234F1Z8\n--------------------------------\nThank you for choosing CampusNest!`;
                  const blob = new Blob([receiptContent], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `CampusNest_Receipt_${completedTxn.transactionRef}.txt`;
                  a.click();
                }}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800 font-bold text-xs text-slate-300 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Tax Invoice
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs transition-all shadow-lg shadow-emerald-500/20"
              >
                Done & View Booking
              </button>
            </div>
          </div>
        ) : (
          /* PAYMENT FORM */
          <div className="flex flex-col flex-1 overflow-hidden bg-slate-900/90">
            {/* Tabs */}
            <div className="flex border-b border-slate-800 bg-slate-950 text-xs font-semibold overflow-x-auto">
              <button
                onClick={() => {
                  setActiveTab('upi_qr');
                  setOtpStep(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'upi_qr'
                    ? 'border-emerald-400 bg-slate-900 text-emerald-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>UPI QR Code</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('upi_intent');
                  setOtpStep(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'upi_intent'
                    ? 'border-emerald-400 bg-slate-900 text-emerald-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>UPI Apps (GPay/PhonePe)</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('cards');
                  setOtpStep(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'cards'
                    ? 'border-emerald-400 bg-slate-900 text-emerald-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>RuPay / Cards</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('net_banking');
                  setOtpStep(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'net_banking'
                    ? 'border-emerald-400 bg-slate-900 text-emerald-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Net Banking</span>
              </button>
              {isRecurringMandate && (
                <button
                  onClick={() => {
                    setActiveTab('upi_mandate');
                    setOtpStep(false);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
                    activeTab === 'upi_mandate'
                      ? 'border-purple-400 bg-slate-900 text-purple-400 font-bold'
                      : 'border-transparent text-purple-300 bg-purple-950/30 hover:bg-purple-950/50'
                  }`}
                >
                  <Zap className="w-4 h-4 text-purple-400" />
                  <span>UPI Autopay</span>
                </button>
              )}
            </div>

            {/* Tab Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {/* TAB 1: UPI QR CODE */}
              {activeTab === 'upi_qr' && (
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-950/60 px-3.5 py-1.5 rounded-full border border-amber-500/30 font-mono">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>QR expires in {formatTimer(qrTimer)}</span>
                  </div>

                  {/* Simulated SVG QR Code */}
                  <div className="relative p-4 bg-white rounded-3xl border-2 border-emerald-400 shadow-xl shadow-emerald-500/10">
                    <svg
                      viewBox="0 0 200 200"
                      className="w-44 h-44"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Stylized QR pattern */}
                      <rect width="200" height="200" fill="#ffffff" />
                      {/* Corner 1 */}
                      <rect x="10" y="10" width="50" height="50" fill="#090d16" rx="8" />
                      <rect x="20" y="20" width="30" height="30" fill="#ffffff" rx="4" />
                      <rect x="26" y="26" width="18" height="18" fill="#10b981" rx="3" />
                      {/* Corner 2 */}
                      <rect x="140" y="10" width="50" height="50" fill="#090d16" rx="8" />
                      <rect x="150" y="20" width="30" height="30" fill="#ffffff" rx="4" />
                      <rect x="156" y="26" width="18" height="18" fill="#10b981" rx="3" />
                      {/* Corner 3 */}
                      <rect x="10" y="140" width="50" height="50" fill="#090d16" rx="8" />
                      <rect x="20" y="150" width="30" height="30" fill="#ffffff" rx="4" />
                      <rect x="26" y="156" width="18" height="18" fill="#10b981" rx="3" />
                      {/* Data Dots matrix */}
                      <rect x="70" y="20" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="90" y="20" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="110" y="20" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="70" y="40" width="12" height="12" fill="#10b981" rx="2" />
                      <rect x="90" y="50" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="110" y="40" width="12" height="12" fill="#090d16" rx="2" />

                      <rect x="20" y="70" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="40" y="80" width="12" height="12" fill="#10b981" rx="2" />
                      <rect x="20" y="100" width="12" height="12" fill="#090d16" rx="2" />

                      <rect x="70" y="70" width="60" height="60" fill="#ecfdf5" rx="8" />
                      <rect x="80" y="80" width="40" height="40" fill="#059669" rx="6" />
                      <text
                        x="100"
                        y="105"
                        fill="#ffffff"
                        fontSize="14"
                        fontWeight="bold"
                        textAnchor="middle"
                        fontFamily="system-ui"
                      >
                        UPI
                      </text>

                      <rect x="140" y="70" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="160" y="80" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="175" y="100" width="12" height="12" fill="#10b981" rx="2" />

                      <rect x="70" y="140" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="90" y="150" width="12" height="12" fill="#10b981" rx="2" />
                      <rect x="110" y="140" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="140" y="140" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="160" y="150" width="12" height="12" fill="#090d16" rx="2" />
                      <rect x="175" y="170" width="12" height="12" fill="#10b981" rx="2" />
                    </svg>
                  </div>

                  <div className="text-xs text-slate-400">
                    Scan with any UPI app:{' '}
                    <span className="font-bold text-slate-200">
                      GPay, PhonePe, Paytm, BHIM, Cred, AmazonPay
                    </span>
                  </div>

                  {/* VPA ID with Copy Button */}
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3.5 py-2 rounded-xl text-xs">
                    <span className="text-slate-500">Merchant VPA:</span>
                    <span className="font-mono font-bold text-slate-200">campusnest.pay@icici</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText('campusnest.pay@icici');
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 2000);
                      }}
                      className="text-emerald-400 hover:text-emerald-300 p-1"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <button
                    onClick={() => handleSimulatePayment('UPI QR Scan (Auto-approved)', 'upi_qr')}
                    disabled={isProcessing}
                    className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Verifying Bank Settlement...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Simulate QR Scan & Authorize (₹{amount.toLocaleString('en-IN')})</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* TAB 2: UPI APPS INTENT & VPA INPUT */}
              {activeTab === 'upi_intent' && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-slate-300">Choose your UPI App:</label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'gpay', label: 'Google Pay', color: 'border-blue-500/60 bg-blue-950/40 text-blue-300' },
                      { id: 'phonepe', label: 'PhonePe', color: 'border-purple-500/60 bg-purple-950/40 text-purple-300' },
                      { id: 'paytm', label: 'Paytm UPI', color: 'border-sky-500/60 bg-sky-950/40 text-sky-300' },
                      { id: 'bhim', label: 'BHIM UPI', color: 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300' },
                      { id: 'cred', label: 'CRED UPI', color: 'border-slate-700 bg-slate-950 text-slate-200' },
                    ].map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setSelectedUpiApp(app.id as any)}
                        className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                          selectedUpiApp === app.id
                            ? `${app.color} ring-2 ring-emerald-400/40 shadow-md`
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>{app.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Or Enter Student UPI ID / VPA:
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="e.g. 9811000111@okaxis or roshan@ybl"
                        value={upiIdInput}
                        onChange={(e) => {
                          setUpiIdInput(e.target.value);
                          if (e.target.value.length > 4) {
                            validateUpiId(e.target.value);
                          } else {
                            setUpiIdValid(null);
                          }
                        }}
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-slate-950 text-white transition-all outline-none ${
                          upiIdValid === true
                            ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                            : upiIdValid === false
                            ? 'border-rose-500 ring-2 ring-rose-500/20'
                            : 'border-slate-800 focus:border-emerald-500'
                        }`}
                      />
                      {upiIdValid === true && (
                        <div className="absolute right-3 top-3 text-emerald-400 flex items-center gap-1 text-xs font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Valid VPA</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const providerName =
                        upiIdInput ||
                        (selectedUpiApp === 'gpay'
                          ? 'Google Pay (Instant App Intent)'
                          : selectedUpiApp === 'phonepe'
                          ? 'PhonePe (Instant App Intent)'
                          : 'Paytm UPI');
                      handleSimulatePayment(providerName, 'upi_intent');
                    }}
                    disabled={isProcessing}
                    className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Sending UPI Collect Request to Phone...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        <span>Send Collect & Pay ₹{amount.toLocaleString('en-IN')}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* TAB 3: CARDS & RUPAY */}
              {activeTab === 'cards' && (
                <div>
                  {!otpStep ? (
                    <form onSubmit={handleCardSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Name as on Student Debit Card"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Card Number (RuPay, Visa, Mastercard)
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          placeholder="6074 •••• •••• 8921"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 font-mono outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            required
                            placeholder="08/29"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 font-mono outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">CVV / Security Code</label>
                          <input
                            type="password"
                            required
                            placeholder="•••"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-emerald-500 font-mono outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>256-Bit SSL Encrypted. Zero liability card protection.</span>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 mt-3"
                      >
                        <span>Generate Bank OTP (₹{amount.toLocaleString('en-IN')})</span>
                      </button>
                    </form>
                  ) : (
                    /* OTP STEP */
                    <div className="space-y-4 py-2 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-base text-white font-['Outfit']">Enter Bank OTP</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Simulated OTP sent to student registered mobile (+91 98••••••11)
                        </p>
                      </div>
                      <div className="max-w-xs mx-auto">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="123456"
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value)}
                          className="w-full text-center tracking-widest text-xl font-black font-mono py-2.5 border-2 border-emerald-400 bg-slate-950 text-white rounded-2xl outline-none"
                        />
                      </div>
                      <button
                        onClick={() =>
                          handleSimulatePayment(
                            `Card (•••• ${cardNumber.replace(/\s/g, '').slice(-4) || '8921'})`,
                            'cards'
                          )
                        }
                        disabled={isProcessing}
                        className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                      >
                        {isProcessing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                            <span>Authenticating OTP with Bank Server...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Verify & Complete Payment</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: NET BANKING */}
              {activeTab === 'net_banking' && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-slate-300">Popular Indian Banks:</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'sbi', name: 'State Bank of India (SBI)' },
                      { id: 'hdfc', name: 'HDFC Bank' },
                      { id: 'icici', name: 'ICICI Bank' },
                      { id: 'axis', name: 'Axis Bank' },
                      { id: 'kotak', name: 'Kotak Mahindra Bank' },
                      { id: 'pnb', name: 'Punjab National Bank' },
                    ].map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedBank(bank.id)}
                        className={`p-3 rounded-2xl border text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                          selectedBank === bank.id
                            ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300 ring-1 ring-emerald-500'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Building2 className="w-4 h-4 text-slate-500" />
                        <span className="line-clamp-1">{bank.name}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() =>
                      handleSimulatePayment(
                        `${selectedBank.toUpperCase()} Net Banking (Direct Gateway)`,
                        'net_banking'
                      )
                    }
                    disabled={isProcessing}
                    className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Redirecting to Net Banking Portal...</span>
                      </>
                    ) : (
                      <>
                        <Building2 className="w-4 h-4" />
                        <span>Proceed to Net Banking (₹{amount.toLocaleString('en-IN')})</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* TAB 5: UPI RECURRING AUTOPAY MANDATE */}
              {activeTab === 'upi_mandate' && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-purple-950/40 rounded-2xl border border-purple-800/40 text-xs text-purple-300 space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5 text-purple-200">
                      <Zap className="w-4 h-4 text-purple-400" />
                      <span>Setup UPI Autopay / e-Mandate</span>
                    </div>
                    <p className="text-purple-300/80 text-[11px] leading-relaxed">
                      Enjoy hassle-free monthly rent & tiffin renewals. Auto-debits on schedule with 24-hour advance SMS
                      alerts. You can pause or cancel anytime.
                    </p>
                  </div>

                  <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Billing Cycle:</span>
                      <span className="font-semibold text-slate-200">{mandateCycleDesc}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Recurring Amount:</span>
                      <span className="font-black text-emerald-400 font-mono">₹{amount.toLocaleString('en-IN')} / month</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Max Debit Cap:</span>
                      <span className="font-semibold text-slate-300 font-mono">₹{(amount * 1.2).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Enter UPI ID for Mandate Registration:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. yourname@oksbi"
                      value={upiIdInput}
                      onChange={(e) => setUpiIdInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs text-white bg-slate-950 rounded-xl border border-slate-800 focus:border-purple-500 outline-none"
                    />
                  </div>

                  <button
                    onClick={() =>
                      handleSimulatePayment(
                        `UPI Autopay Recurring Mandate (${upiIdInput || 'UPI e-Mandate'})`,
                        'upi_mandate'
                      )
                    }
                    disabled={isProcessing}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white font-black text-sm shadow-lg shadow-purple-600/25 transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Registering Mandate with NPCI...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 text-amber-300" />
                        <span>Authorize Mandate & Pay 1st Month (₹{amount.toLocaleString('en-IN')})</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
