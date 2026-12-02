"use client";

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Download, Search, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';
import { INITIAL_CREDIT_DEBIT } from '@/data/partnerMockData';

export default function CreditDebitPage() {
  const { activeCompany } = usePartner();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const notes = useMemo(() => {
    return INITIAL_CREDIT_DEBIT.filter((n) => {
      if (n.companyId !== activeCompany.id) return false;
      if (typeFilter !== 'All' && n.type !== typeFilter) return false;
      if (query && !n.noteNo.toLowerCase().includes(query.toLowerCase()) && !n.awb.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [activeCompany.id, typeFilter, query]);

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900">Customer Credit / Debit Notes</h1>
            <p className="text-[11px] text-slate-500">
              Weight adjustments, remote area surcharges &amp; billing rebates for {activeCompany.name}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Note No. or AWB..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
          >
            <option value="All">All Types</option>
            <option value="Credit Note">Credit Note</option>
            <option value="Debit Note">Debit Note</option>
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Note No</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">AWB Ref</th>
                  <th className="py-2.5 px-3">Particulars / Reason</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {notes.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No credit or debit notes found for this filter.
                    </td>
                  </tr>
                ) : (
                  notes.map((n) => (
                    <tr key={n.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{n.noteNo}</td>
                      <td className="py-2 px-3 text-slate-600">{n.date}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                            n.type === 'Credit Note' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {n.type === 'Credit Note' ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                          {n.type}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700">{n.awb}</td>
                      <td className="py-2 px-3 text-slate-700">{n.reason}</td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900">
                        ₹{n.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-3">
                        <StatusBadge status={n.status === 'Approved' ? 'Paid' : 'Booked'} />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={() => toast.success(`Downloaded ${n.noteNo}.pdf`)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Download className="w-3.5 h-3.5" />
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
