"use client";

import React, { useMemo } from 'react';
import toast from 'react-hot-toast';
import { AlertCircle, CreditCard, Download } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';

export default function OutstandingPage() {
  const { activeCompany, invoices } = usePartner();

  const unpaidInvoices = useMemo(
    () => invoices.filter((i) => i.paymentStatus !== 'Paid'),
    [invoices]
  );

  const totalUnpaid = useMemo(
    () => unpaidInvoices.reduce((s, i) => s + Number(i.totalAmount || 0), 0),
    [unpaidInvoices]
  );

  const formatINR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" /> Outstanding &amp; Aging
            </h1>
            <p className="text-[11px] text-slate-500">
              Credit limit utilization &amp; overdue invoice aging for {activeCompany.name}
            </p>
          </div>
          <button
            onClick={() => toast.success(`Downloaded Outstanding_Statement_${activeCompany.accountNo}.pdf`)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <Download className="w-3.5 h-3.5" /> Download Statement
          </button>
        </div>

        {/* Aging Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <span className="text-[11px] font-medium text-slate-500">Total Outstanding</span>
            <div className="text-lg font-bold text-slate-900 mt-1">{formatINR(totalUnpaid)}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <span className="text-[11px] font-medium text-slate-500">0 – 15 Days (Current)</span>
            <div className="text-lg font-bold text-teal-700 mt-1">{formatINR(activeCompany.balance)}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <span className="text-[11px] font-medium text-slate-500">16 – 30 Days</span>
            <div className="text-lg font-bold text-amber-600 mt-1">₹0.00</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <span className="text-[11px] font-medium text-slate-500">30+ Days Overdue</span>
            <div className="text-lg font-bold text-rose-600 mt-1">
              {formatINR(
                unpaidInvoices
                  .filter((i) => i.paymentStatus === 'Overdue')
                  .reduce((s, i) => s + i.totalAmount, 0)
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 text-xs font-bold text-slate-800">
            Unpaid / Overdue Invoices ({unpaidInvoices.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Invoice No</th>
                  <th className="py-2.5 px-3">Invoice Date</th>
                  <th className="py-2.5 px-3">Billing Period</th>
                  <th className="py-2.5 px-3 text-right">Amount Due</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {unpaidInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-emerald-700 font-medium">
                      All invoices are settled. Zero overdue balance!
                    </td>
                  </tr>
                ) : (
                  unpaidInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{inv.invoiceNo}</td>
                      <td className="py-2 px-3 text-slate-600">{inv.date}</td>
                      <td className="py-2 px-3 text-slate-600">{inv.billingPeriod}</td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900">{formatINR(inv.totalAmount)}</td>
                      <td className="py-2 px-3">
                        <StatusBadge status={inv.paymentStatus} />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={() => toast.success(`Payment gateway opened for ${inv.invoiceNo}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold"
                        >
                          <CreditCard className="w-3 h-3" /> Pay Now
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
