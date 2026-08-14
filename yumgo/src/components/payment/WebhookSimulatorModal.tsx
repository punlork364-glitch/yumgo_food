import React, { useState } from 'react';
import { X, Send, CheckCircle2, AlertTriangle, Key, Terminal, RefreshCw } from 'lucide-react';
import { PaymentRecord, WebhookEvent } from '../../types/payment';

interface WebhookSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  payments: PaymentRecord[];
  webhooks: WebhookEvent[];
  onTriggerWebhook: (event: WebhookEvent, updatedPaymentStatus?: { paymentId: string; newStatus: PaymentRecord['status'] }) => void;
}

export const WebhookSimulatorModal: React.FC<WebhookSimulatorModalProps> = ({
  isOpen,
  onClose,
  payments,
  webhooks,
  onTriggerWebhook,
}) => {
  if (!isOpen) return null;

  const [selectedPaymentId, setSelectedPaymentId] = useState<string>(payments[0]?.id || '');
  const [eventType, setEventType] = useState<WebhookEvent['eventType']>('payment.success');
  const [isSending, setIsSending] = useState(false);
  const [lastResponse, setLastResponse] = useState<string | null>(null);

  const targetPayment = payments.find((p) => p.id === selectedPaymentId) || payments[0];

  const handleSimulateWebhook = () => {
    if (!targetPayment) return;
    setIsSending(true);
    setLastResponse(null);

    setTimeout(() => {
      let newStatus: PaymentRecord['status'] = targetPayment.status;
      if (eventType === 'payment.success') newStatus = 'Paid';
      if (eventType === 'payment.failed') newStatus = 'Failed';
      if (eventType === 'payment.cancelled') newStatus = 'Cancelled';
      if (eventType === 'refund.completed') newStatus = 'Refunded';
      if (eventType === 'chargeback.created') newStatus = 'Partially Refunded';

      const sampleSignature = `sha256=${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

      const newEvent: WebhookEvent = {
        id: `WH-EVT-${Math.floor(10000 + Math.random() * 90000)}`,
        eventType,
        transactionId: targetPayment.transactionId,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        status: 'Delivered',
        signature: sampleSignature,
        payload: {
          event_type: eventType,
          transaction_id: targetPayment.transactionId,
          order_id: targetPayment.orderId,
          payment_id: targetPayment.id,
          amount_usd: targetPayment.totalAmount,
          currency: targetPayment.currency,
          provider: targetPayment.providerName,
          status: newStatus.toUpperCase(),
          event_time: new Date().toISOString(),
        },
      };

      onTriggerWebhook(newEvent, { paymentId: targetPayment.id, newStatus });
      setIsSending(false);
      setLastResponse(`HTTP 200 OK • Webhook delivered. Updated Payment #${targetPayment.id} status to '${newStatus}'`);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-2xl bg-zinc-900 text-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-black/40">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono">
              <Terminal size={18} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">REAL-TIME WEBHOOK SIMULATOR</h3>
              <p className="text-[10px] text-zinc-400">Test HTTP Webhook Events & HMAC Signatures</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-left">
          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">
                Select Target Payment
              </label>
              <select
                value={selectedPaymentId}
                onChange={(e) => setSelectedPaymentId(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
              >
                {payments.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} - {p.customerName} (${p.totalAmount.toFixed(2)}) [{p.status}]
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">
                Webhook Event Type
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as WebhookEvent['eventType'])}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
              >
                <option value="payment.success">payment.success (Sets status to Paid)</option>
                <option value="payment.failed">payment.failed (Sets status to Failed)</option>
                <option value="refund.completed">refund.completed (Sets status to Refunded)</option>
                <option value="chargeback.created">chargeback.created (Sets status to Partially Refunded)</option>
                <option value="payment.cancelled">payment.cancelled (Sets status to Cancelled)</option>
              </select>
            </div>
          </div>

          {/* Code JSON Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span className="flex items-center space-x-1">
                <Key size={12} className="text-emerald-400" />
                <span>HMAC-SHA256 Signature Header</span>
              </span>
              <span className="text-emerald-400 font-semibold">POST /api/webhooks/receive</span>
            </div>

            <div className="bg-black/80 p-4 rounded-2xl border border-zinc-800 font-mono text-[11px] text-emerald-400 overflow-x-auto leading-relaxed">
              <pre>{JSON.stringify({
                event_type: eventType,
                transaction_id: targetPayment?.transactionId,
                order_id: targetPayment?.orderId,
                payment_id: targetPayment?.id,
                amount_usd: targetPayment?.totalAmount,
                currency: targetPayment?.currency,
                provider: targetPayment?.providerName,
                status: eventType.toUpperCase(),
                timestamp: new Date().toISOString(),
              }, null, 2)}</pre>
            </div>
          </div>

          {/* Trigger Action */}
          <button
            onClick={handleSimulateWebhook}
            disabled={isSending}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isSending ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Dispatching Webhook Request...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Send Webhook POST Request</span>
              </>
            )}
          </button>

          {/* Live Response feedback */}
          {lastResponse && (
            <div className="bg-emerald-950/60 border border-emerald-500/40 p-3 rounded-xl text-emerald-300 text-xs flex items-center space-x-2 animate-fade-in">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
              <span>{lastResponse}</span>
            </div>
          )}

          {/* History table */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
              Recent Webhook Event Delivery Logs ({webhooks.length})
            </h4>
            <div className="divide-y divide-zinc-800 max-h-40 overflow-y-auto bg-black/40 rounded-xl border border-zinc-800 text-xs">
              {webhooks.length === 0 ? (
                <div className="p-4 text-center text-zinc-500">No webhooks dispatched yet.</div>
              ) : (
                webhooks.map((wh) => (
                  <div key={wh.id} className="p-3 flex items-center justify-between font-mono text-[11px]">
                    <div>
                      <span className="font-bold text-white">{wh.eventType}</span>
                      <p className="text-zinc-500 text-[10px]">{wh.transactionId} • {wh.timestamp}</p>
                    </div>
                    <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-semibold">
                      {wh.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
