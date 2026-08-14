import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2, ArrowRight, ShoppingBag } from 'lucide-react';
import { apiGet } from '../../api/client';

interface PaymentReturnPageProps {
  orderId: string;
  onSuccess: (order: any) => void;
  onGoToMenu: () => void;
}

export const PaymentReturnPage: React.FC<PaymentReturnPageProps> = ({
  orderId,
  onSuccess,
  onGoToMenu,
}) => {
  const [status, setStatus] = useState<'pending' | 'paid' | 'failed'>('pending');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [polledCount, setPolledCount] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    const checkStatus = async () => {
      try {
        const response = await apiGet(`/checkout/status/${orderId}`);
        const data = response.data;
        
        if (data.payment_status === 'paid') {
          setStatus('paid');
          // Call success callback to add order to trackable list and clear cart
          onSuccess(data);
          clearInterval(interval);
        } else if (data.status === 'cancelled' || data.payment_status === 'failed') {
          setStatus('failed');
          clearInterval(interval);
        } else {
          // If still pending, keep polling until max limit (30 seconds / 10 polls)
          setPolledCount((prev) => {
            if (prev >= 10) {
              setStatus('failed');
              setErrorMsg('Transaction verification timed out. Please check with support or retry.');
              clearInterval(interval);
              return prev;
            }
            return prev + 1;
          });
        }
      } catch (err: any) {
        console.error('Error fetching payment status:', err);
        // Don't stop polling on single failure, but log it
      }
    };

    // Run immediately
    checkStatus();

    // Poll every 3 seconds
    interval = setInterval(checkStatus, 3000);

    return () => clearInterval(interval);
  }, [orderId]);

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
      {status === 'pending' && (
        <div className="bg-white rounded-3xl p-8 border border-zinc-100 shadow-xl space-y-6">
          <Loader2 size={56} className="mx-auto text-[#B91C1C] animate-spin stroke-[1.5]" />
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-zinc-900">Verifying Payment</h2>
            <p className="text-zinc-500 text-xs sm:text-sm">
              We are checking your payment status with the gateway. This will take a few moments. Please do not close or reload the browser.
            </p>
          </div>
          <div className="text-[10px] text-zinc-400 font-medium">
            Attempt {polledCount} of 10...
          </div>
        </div>
      )}

      {status === 'paid' && (
        <div className="bg-white rounded-3xl p-8 border border-zinc-100 shadow-xl space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} className="stroke-[1.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-zinc-900">Payment Successful!</h2>
            <p className="text-zinc-500 text-xs sm:text-sm">
              Thank you for your order! Your payment was verified and sent to the kitchen for preparation.
            </p>
          </div>
          <div className="bg-zinc-50 p-4 rounded-2xl text-xs space-y-1">
            <div className="flex justify-between font-medium">
              <span className="text-zinc-500">Order ID:</span>
              <span className="font-mono text-zinc-950 font-bold">#{orderId}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-zinc-500">Gateway:</span>
              <span className="text-zinc-950">ABA PayWay</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-zinc-500">Status:</span>
              <span className="text-emerald-600 font-bold">Paid</span>
            </div>
          </div>
          <button
            onClick={() => onSuccess(null)}
            className="w-full bg-[#B91C1C] hover:bg-[#991B1B] text-white py-3 rounded-xl font-semibold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Track Order Status</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {status === 'failed' && (
        <div className="bg-white rounded-3xl p-8 border border-zinc-100 shadow-xl space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <XCircle size={36} className="stroke-[1.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-zinc-900">Payment Failed</h2>
            <p className="text-zinc-500 text-xs sm:text-sm">
              {errorMsg || 'We could not verify your payment transaction. Please try checking out again or contact support.'}
            </p>
          </div>
          <button
            onClick={onGoToMenu}
            className="w-full bg-[#111111] hover:bg-zinc-900 text-white py-3 rounded-xl font-semibold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <ShoppingBag size={16} />
            <span>Return to Menu</span>
          </button>
        </div>
      )}
    </div>
  );
};
