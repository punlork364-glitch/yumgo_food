import React, { useState } from 'react';
import { X, Database, Server, Code2, Layers, CheckCircle2, Copy, Check } from 'lucide-react';

interface DatabaseApiDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseApiDocsModal: React.FC<DatabaseApiDocsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'schema' | 'api' | 'architecture'>('schema');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const sqlSchemaCode = `-- PostgreSQL Normalized Database Schema for Payment Gateway Module

CREATE TABLE payment_providers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'cambodia' or 'international'
    fee_percent DECIMAL(5,2) DEFAULT 0.00,
    supports_khr BOOLEAN DEFAULT TRUE,
    supports_usd BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id VARCHAR(50) PRIMARY KEY, -- e.g. PAY-2026-9041
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    order_id VARCHAR(50) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50),
    payment_method VARCHAR(50) NOT NULL,
    provider_id VARCHAR(50) REFERENCES payment_providers(id),
    currency VARCHAR(10) CHECK (currency IN ('USD', 'KHR')),
    exchange_rate DECIMAL(10,2) DEFAULT 4100.00,
    amount_usd DECIMAL(10,2) NOT NULL,
    amount_khr BIGINT NOT NULL,
    discount DECIMAL(10,2) DEFAULT 0.00,
    tax DECIMAL(10,2) DEFAULT 0.00,
    service_fee DECIMAL(10,2) DEFAULT 0.50,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    reference_number VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_txn ON payments(transaction_id);

CREATE TABLE refunds (
    id VARCHAR(50) PRIMARY KEY,
    payment_id VARCHAR(50) REFERENCES payments(id) ON DELETE CASCADE,
    transaction_id VARCHAR(100) NOT NULL,
    amount_usd DECIMAL(10,2) NOT NULL,
    amount_khr BIGINT NOT NULL,
    refund_type VARCHAR(20) CHECK (refund_type IN ('full', 'partial')),
    reason TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'Completed',
    refunded_by VARCHAR(100) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payment_webhooks (
    id VARCHAR(50) PRIMARY KEY,
    event_type VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(100) NOT NULL,
    signature VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(30) DEFAULT 'Delivered',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`;

  const apiEndpointsCode = `// REST API Endpoint Specifications (FastAPI / Node.js)

// 1. Create Payment Request
POST /api/v1/payments/create
Content-Type: application/json
Authorization: Bearer <jwt_token>

Request Payload:
{
  "order_id": "ORD-894120",
  "payment_method": "khqr", // or "aba_payway", "visa", "stripe", "paypal"
  "currency": "USD",
  "amount_usd": 24.50,
  "discount": 2.00,
  "tax": 1.96,
  "service_fee": 0.50,
  "customer_info": {
    "name": "Sophea Chan",
    "email": "sophea.chan@kh-mail.com",
    "phone": "+855 12 888 999"
  }
}

Response (201 Created):
{
  "payment_id": "PAY-2026-9041",
  "transaction_id": "TXN_KHQR_8829104",
  "khqr_payload": "00020101021238580016A0000007700000010108BAKONG...",
  "status": "Pending",
  "total_usd": 24.96,
  "total_khr": 102336,
  "expires_in_seconds": 300
}

// 2. Receive Provider Webhook Event
POST /api/v1/webhooks/receive
X-Webhook-Signature: sha256=9f8a7b6c5d4e3f2a1b0c9d8e7f6a...

Payload:
{
  "event_type": "payment.success",
  "transaction_id": "TXN_KHQR_8829104",
  "status": "SUCCESS",
  "paid_at": "2026-08-01T10:14:22Z"
}

// 3. Issue Full or Partial Refund
POST /api/v1/payments/:id/refund
Authorization: Bearer <admin_token>

Payload:
{
  "refund_type": "partial",
  "amount_usd": 10.00,
  "reason": "Missing 1x item in package"
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-4xl bg-zinc-900 text-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-black/40">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Database size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">PAYMENT GATEWAY ARCHITECTURE & API SPECIFICATION</h3>
              <p className="text-xs text-zinc-400">Database Schemas, REST API Endpoints & Webhook Contracts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-800 bg-zinc-950 px-6 pt-3 space-x-4">
          <button
            onClick={() => setActiveTab('schema')}
            className={`pb-3 text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 relative ${
              activeTab === 'schema' ? 'text-blue-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Database size={15} />
            <span>Database Schema (PostgreSQL)</span>
            {activeTab === 'schema' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />}
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`pb-3 text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 relative ${
              activeTab === 'api' ? 'text-blue-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Server size={15} />
            <span>REST API Specifications</span>
            {activeTab === 'api' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />}
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`pb-3 text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 relative ${
              activeTab === 'architecture' ? 'text-blue-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Layers size={15} />
            <span>Workflow & Security Model</span>
            {activeTab === 'architecture' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />}
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-left flex-1">
          {activeTab === 'schema' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Normalized PostgreSQL Tables & Indexes</span>
                <button
                  onClick={() => copyCode(sqlSchemaCode, 1)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  {copiedIndex === 1 ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span>{copiedIndex === 1 ? 'Copied SQL!' : 'Copy SQL Schema'}</span>
                </button>
              </div>

              <div className="bg-black/90 p-4 rounded-2xl border border-zinc-800 font-mono text-xs text-blue-300 overflow-x-auto leading-relaxed">
                <pre>{sqlSchemaCode}</pre>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>FastAPI / Node.js Endpoint Contracts</span>
                <button
                  onClick={() => copyCode(apiEndpointsCode, 2)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  {copiedIndex === 2 ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span>{copiedIndex === 2 ? 'Copied API Spec!' : 'Copy API Spec'}</span>
                </button>
              </div>

              <div className="bg-black/90 p-4 rounded-2xl border border-zinc-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
                <pre>{apiEndpointsCode}</pre>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="space-y-6 text-xs text-zinc-300 leading-relaxed">
              <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <CheckCircle2 size={18} className="text-emerald-400" />
                  <span>Security & PCI DSS Best Practices</span>
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-zinc-400 list-disc list-inside">
                  <li><strong>TLS 1.3 Encryption:</strong> All client-to-server and gateway traffic forced over HTTPS.</li>
                  <li><strong>HMAC Webhook Signatures:</strong> SHA256 header validation prevents payload tampering.</li>
                  <li><strong>Tokenization:</strong> Zero raw credit card storage in application database.</li>
                  <li><strong>JWT Authentication:</strong> Bearer token verification for admin refund endpoints.</li>
                  <li><strong>KHQR Compliance:</strong> Dynamic EMV standard payload formatting for NBC Bakong node.</li>
                  <li><strong>Audit Logging:</strong> Every refund, status change, and webhook event logged with timestamp.</li>
                </ul>
              </div>

              <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800 space-y-3">
                <h4 className="text-sm font-bold text-white">Checkout Payment Lifecycle Workflow</h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
                  <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                    <span className="font-bold text-blue-400 block mb-1">1. Initiate</span>
                    <span className="text-[11px] text-zinc-400">Order created, KHQR/Card request generated.</span>
                  </div>
                  <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                    <span className="font-bold text-amber-400 block mb-1">2. Process</span>
                    <span className="text-[11px] text-zinc-400">Scan QR or enter card &rarr; routed to gateway.</span>
                  </div>
                  <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                    <span className="font-bold text-emerald-400 block mb-1">3. Verify</span>
                    <span className="text-[11px] text-zinc-400">Webhook POST received & signature verified.</span>
                  </div>
                  <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                    <span className="font-bold text-purple-400 block mb-1">4. Complete</span>
                    <span className="text-[11px] text-zinc-400">Receipt generated & kitchen order marked Paid.</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
