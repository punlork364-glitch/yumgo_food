import React, { useState } from 'react';
import { Search, Filter, Download, Eye, RefreshCcw, CheckCircle2, AlertCircle, Clock, XCircle, FileText, ArrowUpDown } from 'lucide-react';
import { PaymentRecord, PaymentStatus } from '../../types/payment';

interface TransactionManagerProps {
  payments: PaymentRecord[];
  onViewInvoice: (payment: PaymentRecord) => void;
  onInitiateRefund: (payment: PaymentRecord) => void;
}

export const TransactionManager: React.FC<TransactionManagerProps> = ({
  payments,
  onViewInvoice,
  onInitiateRefund,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.providerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const timeA = new Date(`${a.paymentDate} ${a.paymentTime}`).getTime();
    const timeB = new Date(`${b.paymentDate} ${b.paymentTime}`).getTime();
    return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
  });

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case 'Paid':
        return (
          <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
            <CheckCircle2 size={12} className="text-emerald-600" />
            <span>Paid</span>
          </span>
        );
      case 'Pending':
      case 'Processing':
        return (
          <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
            <Clock size={12} className="text-amber-600" />
            <span>{status}</span>
          </span>
        );
      case 'Failed':
      case 'Cancelled':
      case 'Expired':
        return (
          <span className="inline-flex items-center space-x-1 bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
            <XCircle size={12} className="text-red-600" />
            <span>{status}</span>
          </span>
        );
      case 'Refunded':
      case 'Partially Refunded':
        return (
          <span className="inline-flex items-center space-x-1 bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
            <RefreshCcw size={12} className="text-purple-600" />
            <span>{status}</span>
          </span>
        );
      default:
        return null;
    }
  };

  const handleExportCsv = () => {
    const headers = ['Payment ID,Transaction ID,Order ID,Customer,Email,Provider,Status,Amount USD,Amount KHR,Date,Time\n'];
    const rows = filteredPayments.map(
      (p) => `${p.id},${p.transactionId},${p.orderId},"${p.customerName}",${p.customerEmail},"${p.providerName}",${p.status},${p.totalAmount},${p.amountKhr},${p.paymentDate},${p.paymentTime}`
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + headers.concat(rows).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Transactions_Report_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header controls: Search, Filter, Export */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-zinc-100 shadow-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-3 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by Payment ID, Order ID, Customer, or Provider..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-2 text-xs text-zinc-800 outline-none focus:border-[#B91C1C] transition-colors"
          />
        </div>

        {/* Status Filter & Export */}
        <div className="flex items-center space-x-3 overflow-x-auto">
          <div className="flex items-center space-x-1.5 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-1.5 shrink-0">
            <Filter size={14} className="text-zinc-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-semibold text-zinc-800 outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
              <option value="Partially Refunded">Partially Refunded</option>
            </select>
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="p-2 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 rounded-xl text-zinc-600 transition-colors cursor-pointer shrink-0"
            title="Sort Date"
          >
            <ArrowUpDown size={16} />
          </button>

          <button
            onClick={handleExportCsv}
            className="bg-[#111111] hover:bg-black text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-100 text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Payment / Txn ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Method / Provider</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount (USD / KHR)</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-medium text-zinc-700">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-zinc-400">
                    No matching payment transactions found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-zinc-900 block">{p.id}</span>
                      <span className="text-[10px] text-zinc-400 font-mono">{p.transactionId}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-zinc-900 block">{p.customerName}</span>
                      <span className="text-[10px] text-zinc-500">{p.customerEmail}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-zinc-800 block">{p.providerName}</span>
                      <span className="text-[10px] text-zinc-400 uppercase">Order #{p.orderId}</span>
                    </td>
                    <td className="px-4 py-3.5">{getStatusBadge(p.status)}</td>
                    <td className="px-4 py-3.5 text-right font-mono">
                      <span className="font-bold text-[#B91C1C] block">${p.totalAmount.toFixed(2)}</span>
                      <span className="text-[10px] text-zinc-500">៛{p.amountKhr.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-[11px] text-zinc-500">
                      <div>{p.paymentDate}</div>
                      <div className="text-[10px] text-zinc-400">{p.paymentTime}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => onViewInvoice(p)}
                          className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                          title="View Receipt & Invoice"
                        >
                          <FileText size={16} />
                        </button>
                        {p.status === 'Paid' && (
                          <button
                            onClick={() => onInitiateRefund(p)}
                            className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Initiate Refund"
                          >
                            <RefreshCcw size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
