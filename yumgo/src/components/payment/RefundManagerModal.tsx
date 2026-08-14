import React, { useState } from 'react';
import { X, RefreshCcw, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { PaymentRecord, RefundRecord } from '../../types/payment';

interface RefundManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: PaymentRecord | null;
  onProcessRefund: (refund: RefundRecord, updatedStatus: 'Refunded' | 'Partially Refunded') => void;
}

export const RefundManagerModal: React.FC<RefundManagerModalProps> = ({
  isOpen,
  onClose,
  payment,
  onProcessRefund,
}) => {
  if (!isOpen || !payment) return null;

  const [refundType, setRefundType] = useState<'full' | 'partial'>('full');
  const [partialAmount, setPartialAmount] = useState<string>('');
  const [reason, setReason] = useState<string>('Customer Request');
  const [customReason, setCustomReason] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  const isFull = refundType === 'full';
  const refundAmountUsd = isFull ? payment.totalAmount : parseFloat(partialAmount) || 0;
  const refundAmountKhr = Math.round(refundAmountUsd * payment.exchangeRate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (refundAmountUsd <= 0 || refundAmountUsd > payment.totalAmount) return;

    setIsProcessing(true);

    setTimeout(() => {
      const finalReason = reason === 'Other' ? customReason : reason;
      const newRefund: RefundRecord = {
        id: `REFUND-${Math.floor(100 + Math.random() * 900)}`,
        paymentId: payment.id,
        transactionId: payment.transactionId,
        amountUsd: refundAmountUsd,
        amountKhr: refundAmountKhr,
        type: refundType,
        reason: finalReason || 'Refund processed',
        refundDate: new Date().toISOString().substring(0, 10),
        refundTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'Completed',
        refundedBy: 'Support Admin',
      };

      const newStatus = refundType === 'full' ? 'Refunded' : 'Partially Refunded';
      onProcessRefund(newRefund, newStatus);
      setIsProcessing(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-100">
        {/* Header */}
        <div className="px-6 py-4 bg-[#111111] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <RefreshCcw size={18} className="text-[#B91C1C]" />
            <h3 className="font-bold text-sm tracking-wide uppercase">Initiate Refund</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          {/* Target Payment Info */}
          <div className="bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200 text-xs space-y-1">
            <div className="flex justify-between font-bold text-zinc-900">
              <span>Payment #{payment.id}</span>
              <span className="text-[#B91C1C]">${payment.totalAmount.toFixed(2)}</span>
            </div>
            <p className="text-zinc-500">Customer: {payment.customerName} ({payment.customerEmail})</p>
            <p className="text-zinc-500">Provider: {payment.providerName} • Txn: {payment.transactionId}</p>
          </div>

          {/* Refund Type selector */}
          <div>
            <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
              Refund Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRefundType('full')}
                className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  refundType === 'full'
                    ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-sm'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                Full Refund (${payment.totalAmount.toFixed(2)})
              </button>
              <button
                type="button"
                onClick={() => setRefundType('partial')}
                className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  refundType === 'partial'
                    ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-sm'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                Partial Refund
              </button>
            </div>
          </div>

          {/* Partial amount input */}
          {refundType === 'partial' && (
            <div className="animate-fade-in">
              <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
                Partial Amount to Refund ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                max={payment.totalAmount}
                required
                placeholder={`Max $${payment.totalAmount.toFixed(2)}`}
                value={partialAmount}
                onChange={(e) => setPartialAmount(e.target.value)}
                className="w-full border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-[#B91C1C]"
              />
            </div>
          )}

          {/* Reason selector */}
          <div>
            <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
              Refund Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border border-zinc-300 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-[#B91C1C]"
            >
              <option value="Customer Request">Customer Requested Order Cancellation</option>
              <option value="Item Out of Stock">Item Out of Stock in Kitchen</option>
              <option value="Delivery Delay">Excessive Delivery Delay</option>
              <option value="Duplicate Charge">Duplicate Payment Charge</option>
              <option value="Quality Concern">Food Quality Complaint</option>
              <option value="Other">Other / Custom Reason</option>
            </select>
          </div>

          {reason === 'Other' && (
            <div>
              <input
                type="text"
                required
                placeholder="Specify reason..."
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                className="w-full border border-zinc-300 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-[#B91C1C]"
              />
            </div>
          )}

          {/* Summary */}
          <div className="bg-red-50/60 p-3 rounded-xl border border-red-200 text-xs text-red-900 flex items-start space-x-2">
            <ShieldAlert size={16} className="text-[#B91C1C] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Total to be refunded: ${refundAmountUsd.toFixed(2)} (៛{refundAmountKhr.toLocaleString()})</p>
              <p className="text-[10px] text-red-700">Funds will be returned to the customer's {payment.providerName} account within 1-3 business days.</p>
            </div>
          </div>

          {/* Action */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="bg-[#B91C1C] hover:bg-[#991B1B] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-1.5 active:scale-95 disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Processing Refund...</span>
              ) : (
                <>
                  <RefreshCcw size={14} />
                  <span>Confirm & Issue Refund</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
