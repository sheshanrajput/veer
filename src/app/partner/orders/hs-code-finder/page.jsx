"use client";

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Search, Copy, Check, BookOpen } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { HS_CODES_DB } from '@/data/partnerMockData';

export default function HsCodeFinderPage() {
  const [query, setQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState('All');
  const [copiedCode, setCopiedCode] = useState(null);

  const chapters = useMemo(() => {
    const set = new Set(HS_CODES_DB.map((h) => h.chapter));
    return ['All', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    return HS_CODES_DB.filter((item) => {
      if (chapterFilter !== 'All' && item.chapter !== chapterFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          item.code.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.chapter.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, chapterFilter]);

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    toast.success(`HS Code ${code} copied to clipboard`);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div>
          <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" /> HS Code Finder
          </h1>
          <p className="text-[11px] text-slate-500">
            Search Harmonized System (HSN/HS) tariff codes for international customs declarations
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product name, keyword (e.g. cotton, pharma, leather) or HS code..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
          >
            {chapters.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Chapters' : c}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">HS Code</th>
                  <th className="py-2.5 px-3">Chapter / Category</th>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3 text-center">GST</th>
                  <th className="py-2.5 px-3 text-center">Import Duty</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.code} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono font-bold text-indigo-700 whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{item.chapter}</td>
                    <td className="py-2 px-3 text-slate-800">{item.description}</td>
                    <td className="py-2 px-3 text-center font-semibold text-slate-700">{item.gst}</td>
                    <td className="py-2 px-3 text-center font-semibold text-slate-700">{item.duty}</td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => copyCode(item.code)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-[11px] font-semibold text-slate-700 transition-colors"
                      >
                        {copiedCode === item.code ? (
                          <><Check className="w-3 h-3 text-teal-600" /> Copied</>
                        ) : (
                          <><Copy className="w-3 h-3" /> Copy HS Code</>
                        )}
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
