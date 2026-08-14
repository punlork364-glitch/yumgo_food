import React, { useState } from 'react';
import { DollarSign, CheckCircle2, Clock, AlertTriangle, RefreshCcw, TrendingUp, PieChart as PieIcon, BarChart3, Database, Terminal, FileText, ArrowUpRight } from 'lucide-react';
import { PaymentRecord, RefundRecord, WebhookEvent } from '../../types/payment';
import { TransactionManager } from './TransactionManager';
import { USD_TO_KHR_RATE } from '../../data/paymentMockData';

interface PaymentAdminDashboardProps {
  payments: PaymentRecord[];
  refunds: RefundRecord[];
  webhooks: WebhookEvent[];
  onViewInvoice: (payment: PaymentRecord) => void;
  onInitiateRefund: (payment: PaymentRecord) => void;
  onOpenWebhookSimulator: () => void;
  onOpenApiDocs: () => void;
}

export const PaymentAdminDashboard: React.FC<PaymentAdminDashboardProps> = ({
  payments,
  refunds,
  webhooks,
  onViewInvoice,
  onInitiateRefund,
  onOpenWebhookSimulator,
  onOpenApiDocs,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'transactions' | 'refunds'>('analytics');

  // Compute Metrics
  const paidPayments = payments.filter((p) => p.status === 'Paid');
  const pendingPayments = payments.filter((p) => p.status === 'Pending' || p.status === 'Processing');
  const failedPayments = payments.filter((p) => p.status === 'Failed' || p.status === 'Cancelled' || p.status === 'Expired');
  const refundedPayments = payments.filter((p) => p.status === 'Refunded' || p.status === 'Partially Refunded');

  const totalRevenueUsd = paidPayments.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalRevenueKhr = Math.round(totalRevenueUsd * USD_TO_KHR_RATE);

  const totalRefundedUsd = refunds.reduce((sum, r) => sum + r.amountUsd, 0);

  const successRate = payments.length > 0 ? Math.round((paidPayments.length / payments.length) * 100) : 100;

  // Breakdown by payment provider
  const providerBreakdown = payments.reduce((acc, p) => {
    acc[p.providerName] = (acc[p.providerName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-zinc-900 via-[#111111] to-zinc-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-zinc-800">
        <div>
          <div className="flex items-center space-x-2 text-xs text-[#B91C1C] font-bold tracking-widest uppercase mb-1">
            <DollarSign size={16} />
            <span>FINANCIAL OPERATIONS GATEWAY</span>
          </div>
          <h1 className="font-display italic text-2xl sm:text-4xl font-extrabold text-white">
            Payment Gateway Command Center
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1 max-w-2xl">
            Real-time monitoring of Cambodian (KHQR, ABA, ACLEDA, Bakong) and International payment transactions, revenue metrics, refunds, and webhooks.
          </p>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3 w-full sm:w-auto">
          <button
            onClick={onOpenWebhookSimulator}
            className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md transition-all cursor-pointer"
          >
            <Terminal size={15} />
            <span>Webhook Simulator</span>
          </button>
          <button
            onClick={onOpenApiDocs}
            className="flex-1 sm:flex-initial bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md transition-all cursor-pointer border border-zinc-700"
          >
            <Database size={15} />
            <span>DB Schema & API Specs</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-zinc-200 space-x-6 text-xs font-bold">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 transition-colors cursor-pointer flex items-center space-x-2 relative ${
            activeTab === 'analytics' ? 'text-[#B91C1C]' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <BarChart3 size={16} />
          <span>Executive Revenue Analytics</span>
          {activeTab === 'analytics' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#B91C1C] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`pb-3 transition-colors cursor-pointer flex items-center space-x-2 relative ${
            activeTab === 'transactions' ? 'text-[#B91C1C]' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <FileText size={16} />
          <span>Transaction Manager ({payments.length})</span>
          {activeTab === 'transactions' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#B91C1C] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('refunds')}
          className={`pb-3 transition-colors cursor-pointer flex items-center space-x-2 relative ${
            activeTab === 'refunds' ? 'text-[#B91C1C]' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <RefreshCcw size={16} />
          <span>Refund Audit History ({refunds.length})</span>
          {activeTab === 'refunds' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#B91C1C] rounded-full" />
          )}
        </button>
      </div>

      {/* Main Content Sections */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          {/* Executive Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Revenue */}
            <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-xs space-y-2 relative overflow-hidden">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                Total Revenue
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-zinc-900">
                  ${totalRevenueUsd.toFixed(2)}
                </span>
                <span className="text-xs font-bold text-emerald-600 flex items-center">
                  <ArrowUpRight size={14} /> +18.4%
                </span>
              </div>
              <span className="text-xs font-bold text-[#E11919] block">
                ៛{totalRevenueKhr.toLocaleString()} KHR
              </span>
            </div>

            {/* Successful Transactions */}
            <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-xs space-y-2">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                <CheckCircle2 size={20} />
              </div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                Successful Payments
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-zinc-900">
                  {paidPayments.length} Paid
                </span>
                <span className="text-xs font-bold text-blue-600">{successRate}% Success Rate</span>
              </div>
              <span className="text-[11px] text-zinc-500 block">Verified via KHQR & Card Gateways</span>
            </div>

            {/* Pending & Processing */}
            <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-xs space-y-2">
              <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                <Clock size={20} />
              </div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                Pending / Failed
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-zinc-900">
                  {pendingPayments.length + failedPayments.length}
                </span>
                <span className="text-xs font-bold text-amber-600">{pendingPayments.length} Active</span>
              </div>
              <span className="text-[11px] text-zinc-500 block">{failedPayments.length} Failed/Expired</span>
            </div>

            {/* Total Refunds */}
            <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-xs space-y-2">
              <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                <RefreshCcw size={20} />
              </div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                Total Refunded
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-zinc-900">
                  ${totalRefundedUsd.toFixed(2)}
                </span>
                <span className="text-xs font-bold text-purple-600">{refunds.length} Refunds</span>
              </div>
              <span className="text-[11px] text-zinc-500 block">Full & Partial Customer Refunds</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chart 1: Revenue & Volume Trend (SVG) */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-zinc-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-zinc-900">Daily Revenue Trend</h3>
                  <p className="text-xs text-zinc-500">Processed gross volume across all gateways</p>
                </div>
                <span className="text-xs font-mono font-bold bg-zinc-100 text-zinc-800 px-3 py-1 rounded-lg">
                  1 USD = 4,100 KHR
                </span>
              </div>

              {/* Responsive SVG Bar Chart */}
              <div className="h-56 w-full pt-4 flex items-end justify-between gap-3 px-2">
                {[
                  { day: 'Mon', amount: 140 },
                  { day: 'Tue', amount: 210 },
                  { day: 'Wed', amount: 180 },
                  { day: 'Thu', amount: 320 },
                  { day: 'Fri', amount: 290 },
                  { day: 'Sat', amount: 450 },
                  { day: 'Sun', amount: 380 },
                ].map((bar, i) => {
                  const heightPercent = Math.min(100, (bar.amount / 500) * 100);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center space-y-2 group">
                      <div className="text-[10px] font-mono font-bold text-zinc-500 group-hover:text-[#B91C1C]">
                        ${bar.amount}
                      </div>
                      <div className="w-full bg-zinc-100 rounded-2xl h-40 flex items-end p-1">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full bg-[#B91C1C] hover:bg-[#991B1B] rounded-xl transition-all duration-500 group-hover:scale-105"
                        />
                      </div>
                      <span className="text-xs font-semibold text-zinc-600">{bar.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 2: Payment Provider Share (Donut SVG) */}
            <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-base text-zinc-900">Gateway Share</h3>
                <p className="text-xs text-zinc-500">Distribution by provider</p>
              </div>

              <div className="space-y-3 pt-2">
                {Object.entries(providerBreakdown).map(([provider, count]) => {
                  const countNum = count as number;
                  const percentage = payments.length > 0 ? Math.round((countNum / payments.length) * 100) : 0;
                  return (
                    <div key={provider} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-zinc-800">
                        <span>{provider}</span>
                        <span>{percentage}% ({countNum})</span>
                      </div>
                      <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${percentage}%` }}
                          className="bg-[#B91C1C] h-full rounded-full transition-all"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <TransactionManager
          payments={payments}
          onViewInvoice={onViewInvoice}
          onInitiateRefund={onInitiateRefund}
        />
      )}

      {activeTab === 'refunds' && (
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-zinc-900">Refund Log Audit Trail</h3>
            <span className="text-xs text-zinc-500">{refunds.length} total refund events</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-100 text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3">Refund ID</th>
                  <th className="px-4 py-3">Payment ID / Txn</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3 text-right">Amount Refunded</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Processed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-medium text-zinc-700">
                {refunds.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3.5 font-bold text-zinc-900">{r.id}</td>
                    <td className="px-4 py-3.5 font-mono text-zinc-800">{r.paymentId}</td>
                    <td className="px-4 py-3.5">
                      <span className="bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                        {r.type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-zinc-600 max-w-xs truncate">{r.reason}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-[#B91C1C]">
                      ${r.amountUsd.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-zinc-500 whitespace-nowrap">{r.refundDate} {r.refundTime}</td>
                    <td className="px-4 py-3.5 text-zinc-500">{r.refundedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
