"use client";

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { LifeBuoy, Phone, Mail, Send, ShieldCheck, Clock } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';

export default function PartnerSupportPage() {
  const { activeCompany } = usePartner();
  const [awb, setAwb] = useState('');
  const [category, setCategory] = useState('Customs Clearance');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState([
    {
      id: 'TKT-4091',
      awb: 'VR884109238',
      category: 'KYC / Commercial Invoice',
      updated: '2026-12-02 11:30',
      status: 'Pending',
    },
    {
      id: 'TKT-3988',
      awb: 'VR884109235',
      category: 'POD Request',
      updated: '2026-12-01 16:45',
      status: 'Delivered',
    },
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const newTicket = {
      id: `TKT-${Math.floor(4100 + Math.random() * 800)}`,
      awb: awb.trim() || 'General Inquiry',
      category,
      updated: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Booked',
    };
    setTickets((prev) => [newTicket, ...prev]);
    setAwb('');
    setMessage('');
    toast.success(`Support Ticket ${newTicket.id} raised`);
  };

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div>
          <h1 className="text-base font-bold text-slate-900">Partner Support Desk</h1>
          <p className="text-[11px] text-slate-500">
            Priority B2B escalation channel for {activeCompany.name}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* Raise Ticket Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3 text-xs"
          >
            <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <LifeBuoy className="w-3.5 h-3.5 text-indigo-600" /> Raise New Ticket
            </h2>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                AWB Number (Optional)
              </label>
              <input
                type="text"
                value={awb}
                onChange={(e) => setAwb(e.target.value)}
                placeholder="e.g. VR884109234"
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                Issue Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option>Customs Clearance</option>
                <option>Pickup / Manifest Delay</option>
                <option>Billing &amp; Credit Limit</option>
                <option>API &amp; Webhook Integration</option>
                <option>Address Correction</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                Description
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your shipment or billing query..."
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
            >
              <Send className="w-3.5 h-3.5" /> Submit Escalation
            </button>
          </form>

          {/* Right: Account Manager + Recent Tickets */}
          <div className="lg:col-span-7 space-y-3">
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                  {activeCompany.manager.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Dedicated Account Manager
                  </div>
                  <div className="text-sm font-bold text-slate-900">{activeCompany.manager.name}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {activeCompany.manager.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {activeCompany.manager.email}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right text-xs">
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  <Clock className="w-3 h-3" /> SLA: &lt; 30 min response
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-100 text-xs font-bold text-slate-800">
                Recent Support Tickets
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase text-slate-500">
                    <th className="py-2 px-3">Ticket ID</th>
                    <th className="py-2 px-3">AWB / Ref</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Last Updated</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{t.id}</td>
                      <td className="py-2 px-3 font-mono text-slate-700">{t.awb}</td>
                      <td className="py-2 px-3 text-slate-700">{t.category}</td>
                      <td className="py-2 px-3 text-slate-500">{t.updated}</td>
                      <td className="py-2 px-3 text-right">
                        <StatusBadge status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
