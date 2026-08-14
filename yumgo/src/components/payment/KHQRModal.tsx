import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, RefreshCw, ShieldCheck, Copy, Check, Smartphone, ArrowRight } from 'lucide-react';
import { USD_TO_KHR_RATE } from '../../data/paymentMockData';

interface KHQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  amountUsd: number;
  orderId: string;
  onPaymentSuccess: (transactionId: string, refNumber: string) => void;
}

export const KHQRModal: React.FC<KHQRModalProps> = ({
  isOpen,
  onClose,
  amountUsd,
  orderId,
  onPaymentSuccess,
}) => {
  if (!isOpen) return null;

  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes countdown
  const [copied, setCopied] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [paymentState, setPaymentState] = useState<'idle' | 'verifying' | 'success'>('idle');

  const amountKhr = Math.round(amountUsd * USD_TO_KHR_RATE);

  useEffect(() => {
    if (timeLeft <= 0 || paymentState === 'success') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, paymentState]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const simulatedRef = `KHQR-${Math.floor(100000 + Math.random() * 900000)}`;
  const simulatedTxn = `TXN_BAKONG_${Math.floor(1000000 + Math.random() * 9000000)}`;

  const handleSimulatePayment = () => {
    setIsSimulating(true);
    setPaymentState('verifying');

    setTimeout(() => {
      setPaymentState('success');
      setIsSimulating(false);
      setTimeout(() => {
        onPaymentSuccess(simulatedTxn, simulatedRef);
      }, 1500);
    }, 2000);
  };

  const handleCopyString = () => {
    const khqrPayload = `00020101021238580016A0000007700000010108BAKONGKH0208YUMGOKH030800109285523456785204581253038405405${amountUsd.toFixed(2)}5802KH5916YUMGO BREAKFAST6010PHNOM PENH62150711${orderId}6304A1B2`;
    navigator.clipboard.writeText(khqrPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-100 animate-scale">
        {/* Authentic KHQR Top Banner Header */}
        <div className="bg-[#E11919] text-white p-4 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
          <div className="flex items-center justify-center space-x-2">
            <div className="bg-white text-[#E11919] font-black text-xl px-2.5 py-0.5 rounded tracking-tighter shadow-sm font-sans">
              KHQR
            </div>
            <span className="text-xs font-semibold tracking-wide uppercase opacity-90">
              EMV Standard Code
            </span>
          </div>
        </div>

        {/* Merchant & Amount Info */}
        <div className="p-6 text-center space-y-4">
          <div>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
              Merchant Name
            </p>
            <h3 className="text-base font-extrabold text-zinc-900 tracking-tight">
              YUMGO BREAKFAST CAMBODIA
            </h3>
            <p className="text-[10px] text-zinc-500 font-medium">PHNOM PENH • ORDER #{orderId}</p>
          </div>

          <div className="bg-zinc-50 p-3.5 rounded-2xl border border-zinc-100 flex items-center justify-between">
            <div className="text-left">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Amount KHR</span>
              <span className="text-xl font-extrabold text-[#E11919]">
                ៛{amountKhr.toLocaleString()}
              </span>
            </div>
            <div className="text-right border-l border-zinc-200 pl-4">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Amount USD</span>
              <span className="text-lg font-bold text-zinc-800">
                ${amountUsd.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Interactive QR Code Frame */}
          <div className="relative mx-auto w-52 h-52 bg-white p-3 rounded-2xl border-2 border-red-500 shadow-md flex flex-col items-center justify-center">
            {paymentState === 'success' ? (
              <div className="flex flex-col items-center justify-center space-y-2 animate-scale text-emerald-600">
                <CheckCircle2 size={64} className="animate-bounce" />
                <span className="text-sm font-bold">Payment Received!</span>
                <span className="text-[10px] text-zinc-500">Redirecting to order...</span>
              </div>
            ) : paymentState === 'verifying' ? (
              <div className="flex flex-col items-center justify-center space-y-3 text-[#E11919]">
                <RefreshCw size={44} className="animate-spin" />
                <span className="text-xs font-bold">Verifying with NBC Bakong...</span>
              </div>
            ) : (
              <>
                {/* SVG Visual KHQR Pattern Generator */}
                <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="100" height="100" fill="white" />
                  {/* Outer corner finders */}
                  <rect x="5" y="5" width="24" height="24" rx="2" fill="black" />
                  <rect x="8" y="8" width="18" height="18" fill="white" />
                  <rect x="11" y="11" width="12" height="12" fill="black" />

                  <rect x="71" y="5" width="24" height="24" rx="2" fill="black" />
                  <rect x="74" y="8" width="18" height="18" fill="white" />
                  <rect x="77" y="11" width="12" height="12" fill="black" />

                  <rect x="5" y="71" width="24" height="24" rx="2" fill="black" />
                  <rect x="8" y="74" width="18" height="18" fill="white" />
                  <rect x="11" y="77" width="12" height="12" fill="black" />

                  {/* Random QR code pixels array visual pattern */}
                  <rect x="34" y="8" width="6" height="6" fill="black" />
                  <rect x="44" y="8" width="6" height="6" fill="black" />
                  <rect x="54" y="8" width="6" height="6" fill="black" />
                  <rect x="34" y="18" width="6" height="6" fill="black" />
                  <rect x="54" y="18" width="6" height="6" fill="black" />
                  
                  <rect x="8" y="34" width="6" height="6" fill="black" />
                  <rect x="18" y="34" width="6" height="6" fill="black" />
                  <rect x="28" y="34" width="6" height="6" fill="black" />
                  <rect x="38" y="34" width="6" height="6" fill="black" />
                  <rect x="58" y="34" width="6" height="6" fill="black" />
                  <rect x="78" y="34" width="6" height="6" fill="black" />

                  <rect x="8" y="44" width="6" height="6" fill="black" />
                  <rect x="28" y="44" width="6" height="6" fill="black" />
                  <rect x="48" y="44" width="6" height="6" fill="black" />
                  <rect x="68" y="44" width="6" height="6" fill="black" />
                  <rect x="88" y="44" width="6" height="6" fill="black" />

                  <rect x="8" y="54" width="6" height="6" fill="black" />
                  <rect x="18" y="54" width="6" height="6" fill="black" />
                  <rect x="38" y="54" width="6" height="6" fill="black" />
                  <rect x="58" y="54" width="6" height="6" fill="black" />
                  <rect x="78" y="54" width="6" height="6" fill="black" />

                  <rect x="34" y="74" width="6" height="6" fill="black" />
                  <rect x="44" y="74" width="6" height="6" fill="black" />
                  <rect x="64" y="74" width="6" height="6" fill="black" />
                  <rect x="84" y="74" width="6" height="6" fill="black" />
                  <rect x="54" y="84" width="6" height="6" fill="black" />
                  <rect x="74" y="84" width="6" height="6" fill="black" />

                  {/* Center Bakong emblem */}
                  <rect x="36" y="36" width="28" height="28" rx="6" fill="#E11919" />
                  <circle cx="50" cy="50" r="9" fill="white" />
                  <path d="M47 50 L50 46 L53 50 L50 54 Z" fill="#E11919" />
                </svg>
              </>
            )}
          </div>

          {/* Countdown & Instructions */}
          {paymentState === 'idle' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs px-2 text-zinc-500">
                <span className="flex items-center space-x-1">
                  <Smartphone size={14} className="text-zinc-400" />
                  <span>Scan with ABA, ACLEDA or Bakong</span>
                </span>
                <span className="font-mono font-bold text-[#E11919]">
                  {formatTime(timeLeft)}
                </span>
              </div>

              {/* Copy KHQR Raw Payload String */}
              <button
                onClick={handleCopyString}
                className="w-full text-[11px] text-zinc-500 hover:text-zinc-800 bg-zinc-100 hover:bg-zinc-200 py-1.5 px-3 rounded-lg flex items-center justify-center space-x-1 transition-colors cursor-pointer"
              >
                {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                <span>{copied ? 'KHQR String Copied!' : 'Copy KHQR Code String'}</span>
              </button>

              {/* Developer Test Simulator Button */}
              <button
                onClick={handleSimulatePayment}
                disabled={isSimulating}
                className="w-full bg-[#E11919] hover:bg-[#c01212] text-white py-3 px-4 rounded-xl text-xs font-bold tracking-wide shadow-md transition-all cursor-pointer flex items-center justify-center space-x-2 active:scale-95"
              >
                <span>Simulate Bank App Payment</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Security Footer */}
        <div className="bg-zinc-100 px-4 py-2 text-center text-[10px] text-zinc-500 flex items-center justify-center space-x-1 border-t border-zinc-200">
          <ShieldCheck size={12} className="text-emerald-600" />
          <span>Secured by NBC Bakong Protocol & TLS 1.3 Encryption</span>
        </div>
      </div>
    </div>
  );
};
