"use client";

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Download, Search, Receipt } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';
import { INITIAL_RECEIPTS } from '@/data/partnerMockData';

export default function ReceiptsPage() {
  const { activeCompany } = usePartner();
  const [query, setQuery] = useState('');

  const receipts = useMemo(() => {
    return INITIAL_RECEIPTS.filter((r) => {
      if (r.companyId !== activeCompany.id) return false;
      if (
        query &&
        !r.receiptNo.toLowerCase().includes(query.toLowerCase()) &&
        !r.reference.toLowerCase().includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [activeCompany.id, query]);

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-teal-600" /> Payment Receipts
            </h1>
            <p className="text-[11px] text-slate-500">
              Cleared payments &amp; bank remittance receipts for {activeCompany.accountNo}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs">
          <div className="relative max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Receipt No. or UTR / Reference..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Receipt No</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Payment Mode</th>
                  <th className="py-2.5 px-3">UTR / Bank Reference</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {receipts.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{r.receiptNo}</td>
                    <td className="py-2 px-3 text-slate-600">{r.date}</td>
                    <td className="py-2 px-3 font-medium text-slate-800">{r.mode}</td>
                    <td className="py-2 px-3 font-mono text-slate-500">{r.reference}</td>
                    <td className="py-2 px-3 text-right font-bold text-emerald-700">
                      ₹{r.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3">
                      <StatusBadge status="Paid" />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        onClick={() => toast.success(`Downloaded Receipt ${r.receiptNo}.pdf`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                      >
                        <Download className="w-3 h-3" /> Receipt PDF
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
