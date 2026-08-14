import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { PaymentRecord } from '../../types/payment';

interface InvoiceModalProps {
  payment: PaymentRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ payment, isOpen, onClose }) => {
  if (!isOpen || !payment) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-100 flex flex-col max-h-[90vh]">
        {/* Header toolbar */}
        <div className="bg-[#111111] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#B91C1C] flex items-center justify-center text-white font-bold">
              <UtensilsCrossed size={16} />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">OFFICIAL RECEIPT</h3>
              <p className="text-[10px] text-zinc-400">YumGo Payment Gateway # {payment.id}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 text-xs"
              title="Print Receipt"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Canvas */}
        <div className="p-6 overflow-y-auto space-y-6 text-left" id="printable-receipt">
          {/* Status Banner */}
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">Payment Status: {payment.status}</p>
                <p className="text-[11px] text-emerald-700">
                  Paid on {payment.paymentDate} at {payment.paymentTime}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold bg-white px-2 py-1 rounded border border-emerald-300">
                {payment.referenceNumber}
              </span>
            </div>
          </div>

          {/* Customer & Merchant Meta */}
          <div className="grid grid-cols-2 gap-4 text-xs border-b border-zinc-100 pb-4">
            <div>
              <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">Customer Info</p>
              <p className="font-bold text-zinc-900">{payment.customerName}</p>
              <p className="text-zinc-500">{payment.customerEmail}</p>
              {payment.customerPhone && <p className="text-zinc-500">{payment.customerPhone}</p>}
            </div>
            <div>
              <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">Payment Details</p>
              <p className="font-bold text-zinc-900">Provider: {payment.providerName}</p>
              <p className="text-zinc-500">Order ID: #{payment.orderId}</p>
              <p className="text-zinc-500">Txn: {payment.transactionId}</p>
            </div>
          </div>

          {/* Amount Breakdown Table */}
          <div className="space-y-2">
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Financial Breakdown</p>
            <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-100 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal Amount</span>
                <span className="font-semibold">${payment.amountUsd.toFixed(2)}</span>
              </div>
              {payment.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Promo Discount Applied</span>
                  <span className="font-semibold">-${payment.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Tax (VAT 8%)</span>
                <span className="font-semibold">${payment.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Payment Gateway Service Fee</span>
                <span className="font-semibold">${payment.serviceFee.toFixed(2)}</span>
              </div>
              
              <div className="border-t border-zinc-200 pt-3 flex justify-between items-baseline">
                <div>
                  <span className="text-sm font-extrabold text-zinc-900 block">Total Paid (USD)</span>
                  <span className="text-[11px] text-zinc-500 font-medium block">
                    Equivalent KHR (Rate: 1 USD = 4,100 KHR)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-extrabold text-[#B91C1C]">
                    ${payment.totalAmount.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-[#E11919] block">
                    ៛{payment.amountKhr.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes or Card Last 4 */}
          {(payment.notes || payment.cardLast4) && (
            <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200 text-xs text-zinc-600 space-y-1">
              {payment.cardLast4 && (
                <p><strong>Card Used:</strong> {payment.cardBrand || 'Card'} ending in •••• {payment.cardLast4}</p>
              )}
              {payment.notes && <p><strong>Notes:</strong> {payment.notes}</p>}
            </div>
          )}

          {/* Security stamp */}
          <div className="pt-2 text-center text-[10px] text-zinc-400 flex items-center justify-center space-x-1">
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>Digital Payment Receipt • Verified by YumGo Gateway Engine</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={() => {
              const textData = `RECEIPT #${payment.id}\nOrder: ${payment.orderId}\nTotal: $${payment.totalAmount.toFixed(2)} (${payment.amountKhr} KHR)\nRef: ${payment.referenceNumber}`;
              const element = document.createElement('a');
              const file = new Blob([textData], { type: 'text/plain' });
              element.href = URL.createObjectURL(file);
              element.download = `Receipt_${payment.id}.txt`;
              document.body.appendChild(element);
              element.click();
            }}
            className="bg-[#111111] hover:bg-black text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-sm"
          >
            <Download size={14} />
            <span>Download Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};
