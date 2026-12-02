"use client";

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { User, Building2, ShieldCheck, Check } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { usePartner } from '@/context/PartnerContext';

export default function PartnerProfilePage() {
  const { activeCompany, userEmail } = usePartner();
  const [phone, setPhone] = useState(activeCompany.manager.phone);
  const [contactEmail, setContactEmail] = useState(userEmail);

  const handleSave = (e) => {
    e.preventDefault();
    toast.success('Partner profile preferences updated');
  };

  return (
    <PartnerShell>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto">
            <User className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            {activeCompany.name} ({activeCompany.accountNo})
          </h1>
          <p className="text-xs text-slate-500">
            Customer Profile • {activeCompany.tier}
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" /> Basic Details
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" /> KYC Verified
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">Full Company Name</span>
              <span className="col-span-2 font-semibold text-slate-900">{activeCompany.name}</span>
            </div>
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">Account Number</span>
              <span className="col-span-2 font-mono font-semibold text-indigo-700">{activeCompany.accountNo}</span>
            </div>
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">GSTIN</span>
              <span className="col-span-2 font-mono text-slate-800">{activeCompany.gstin}</span>
            </div>
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">Default Origin Hub</span>
              <span className="col-span-2 text-slate-800">{activeCompany.defaultHub}</span>
            </div>
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">Contact Person / Manager</span>
              <span className="col-span-2 text-slate-800">{activeCompany.manager.name}</span>
            </div>
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">Phone Number</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="col-span-2 max-w-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div className="py-2.5 grid grid-cols-3 gap-4 items-center">
              <span className="font-semibold text-slate-500">Email Address</span>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="col-span-2 max-w-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              <Check className="w-3.5 h-3.5" /> Save Profile
            </button>
          </div>
        </form>
      </div>
    </PartnerShell>
  );
}
