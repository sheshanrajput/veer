"use client";

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Search, Download, Mail, FileText, RotateCcw } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';

export default function InvoicesPage() {
  const { invoices, activeCompany } = usePartner();

  const [invQuery, setInvQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [eInvFilter, setEInvFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (invQuery && !inv.invoiceNo.toLowerCase().includes(invQuery.toLowerCase())) return false;
      if (paymentFilter !== 'All' && inv.paymentStatus !== paymentFilter) return false;
      if (eInvFilter !== 'All' && inv.eInvoiceStatus !== eInvFilter) return false;
      if (dateFrom && inv.date < dateFrom) return false;
      if (dateTo && inv.date > dateTo) return false;
      return true;
    });
  }, [invoices, invQuery, paymentFilter, eInvFilter, dateFrom, dateTo]);

  const toggleAll = () => {
    if (selectedIds.length === filtered.length) setSelectedIds([]);
    else setSelectedIds(filtered.map((i) => i.id));
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const formatINR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900">Invoices &amp; Billing</h1>
            <p className="text-[11px] text-slate-500">
              GSTIN: <span className="font-mono font-semibold text-slate-700">{activeCompany.gstin}</span> • Monthly &amp; fortnightly statements
            </p>
          </div>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => toast.success(`Downloaded Bulk ZIP (${selectedIds.length} invoice PDFs)`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
              >
                <Download className="w-3.5 h-3.5" /> Download Bulk PDF ({selectedIds.length})
              </button>
              <button
                onClick={() => toast.success(`Sent ${selectedIds.length} invoice(s) to accounts email`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <Mail className="w-3.5 h-3.5" /> Send to Email
              </button>
            </div>
          )}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
            <div className="lg:col-span-2">
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                Invoice Number
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={invQuery}
                  onChange={(e) => setInvQuery(e.target.value)}
                  placeholder="e.g. INV-VR-2026-0841"
                  className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">From Date</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">To Date</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Payment Status</label>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              >
                <option value="All">All</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">E-Invoice</label>
                <select
                  value={eInvFilter}
                  onChange={(e) => setEInvFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="All">All</option>
                  <option value="IRN Generated">IRN Generated</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <button
                onClick={() => {
                  setInvQuery('');
                  setDateFrom('');
                  setDateTo('');
                  setPaymentFilter('All');
                  setEInvFilter('All');
                }}
                className="mt-4 p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={filtered.length > 0 && selectedIds.length === filtered.length}
                      onChange={toggleAll}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                  </th>
                  <th className="py-2.5 px-3">Invoice No</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Billing Period</th>
                  <th className="py-2.5 px-3 text-right">Tax (GST 18%)</th>
                  <th className="py-2.5 px-3 text-right">Total Amount</th>
                  <th className="py-2.5 px-3">E-Invoice</th>
                  <th className="py-2.5 px-3">Payment Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(inv.id)}
                        onChange={() => toggleOne(inv.id)}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold text-indigo-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      {inv.invoiceNo}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{inv.date}</td>
                    <td className="py-2 px-3 text-slate-600">{inv.billingPeriod}</td>
                    <td className="py-2 px-3 text-right text-slate-600">{formatINR(inv.tax)}</td>
                    <td className="py-2 px-3 text-right font-bold text-slate-900">{formatINR(inv.totalAmount)}</td>
                    <td className="py-2 px-3">
                      <StatusBadge status={inv.eInvoiceStatus} />
                    </td>
                    <td className="py-2 px-3">
                      <StatusBadge status={inv.paymentStatus} />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        onClick={() => toast.success(`Downloaded ${inv.invoiceNo}.pdf`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                      >
                        <Download className="w-3 h-3" /> Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
