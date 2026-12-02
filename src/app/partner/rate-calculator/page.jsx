"use client";

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Calculator,
  Plus,
  Trash2,
  Search,
  Clock,
  ArrowRight,
  Plane,
  Package,
} from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { usePartner } from '@/context/PartnerContext';
import { calculateCourierRates } from '@/data/partnerMockData';

export default function RateCalculatorPage() {
  const router = useRouter();
  const { setRatePrefill } = usePartner();

  const [originCountry, setOriginCountry] = useState('India');
  const [originPin, setOriginPin] = useState('380054');
  const [destCountry, setDestCountry] = useState('United Kingdom');
  const [destPin, setDestPin] = useState('EC2N 4BQ');
  const [packages, setPackages] = useState([
    { id: 1, l: 40, w: 30, h: 25, weight: 6.0 },
  ]);
  const [invoiceValue, setInvoiceValue] = useState('12500');
  const [productType, setProductType] = useState('Non-Dox Commercial');
  const [currency, setCurrency] = useState('INR (₹)');

  const [results, setResults] = useState(() =>
    calculateCourierRates({ destCountry: 'United Kingdom', weight: 6.0, productType: 'Non-Dox Commercial' })
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('price'); // 'price' | 'carrier'

  const totalChargeableWeight = useMemo(() => {
    return packages.reduce((sum, p) => {
      const vol = (Number(p.l || 0) * Number(p.w || 0) * Number(p.h || 0)) / 5000;
      return sum + Math.max(Number(p.weight || 0), vol);
    }, 0);
  }, [packages]);

  const handleCalculate = (e) => {
    e.preventDefault();
    const computed = calculateCourierRates({
      destCountry,
      weight: totalChargeableWeight,
      productType,
    });
    setResults(computed);
    toast.success(`Rate Fetched: ${computed.length} carrier services available`);
  };

  const filteredResults = useMemo(() => {
    let list = results.filter(
      (r) =>
        r.carrier.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.service.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (sortBy === 'carrier') {
      list = [...list].sort((a, b) => a.carrier.localeCompare(b.carrier));
    } else {
      list = [...list].sort((a, b) => a.totalPrice - b.totalPrice);
    }
    return list;
  }, [results, searchTerm, sortBy]);

  const handleBookNow = (rate) => {
    setRatePrefill({
      destCountry,
      destPin,
      productType,
      packages,
      selectedRate: rate,
    });
    router.push('/partner/orders/new');
  };

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div>
          <h1 className="text-base font-bold text-slate-900">Advanced Rate Calculator (Live API Desk)</h1>
          <p className="text-[11px] text-slate-500">
            Compare real-time multi-carrier tariffs &amp; book directly into New AWB
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* Left Column: Input Form */}
          <form
            onSubmit={handleCalculate}
            className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-indigo-600" /> Veer Courier Rate Desk
              </h2>
              <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                Chargeable: {totalChargeableWeight.toFixed(2)} kg
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Origin Country
                </label>
                <select
                  value={originCountry}
                  onChange={(e) => setOriginCountry(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option>India</option>
                  <option>UAE</option>
                  <option>Singapore</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Origin Postal Code
                </label>
                <input
                  type="text"
                  value={originPin}
                  onChange={(e) => setOriginPin(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Destination Country
                </label>
                <select
                  value={destCountry}
                  onChange={(e) => setDestCountry(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option>United Kingdom</option>
                  <option>United States</option>
                  <option>Germany</option>
                  <option>UAE</option>
                  <option>Canada</option>
                  <option>Australia</option>
                  <option>Singapore</option>
                  <option>Japan</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Dest. Postal Code
                </label>
                <input
                  type="text"
                  value={destPin}
                  onChange={(e) => setDestPin(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            {/* Packages */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                  <Package className="w-3 h-3" /> Package Dimensions (cm / kg)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPackages((prev) => [...prev, { id: Date.now(), l: 30, w: 20, h: 20, weight: 2.5 }])
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Add package
                </button>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {packages.map((pkg, idx) => (
                  <div key={pkg.id} className="grid grid-cols-12 gap-1.5 items-center">
                    <span className="col-span-1 text-[11px] font-semibold text-slate-400">#{idx + 1}</span>
                    {['l', 'w', 'h', 'weight'].map((f) => (
                      <input
                        key={f}
                        type="number"
                        min="0.1"
                        step="0.1"
                        placeholder={f.toUpperCase()}
                        value={pkg[f]}
                        onChange={(e) =>
                          setPackages((prev) =>
                            prev.map((p) => (p.id === pkg.id ? { ...p, [f]: e.target.value } : p))
                          )
                        }
                        className="col-span-2 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                      />
                    ))}
                    <div className="col-span-3 flex items-center justify-end gap-1">
                      <span className="text-[10px] text-slate-400">kg</span>
                      {packages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPackages((prev) => prev.filter((p) => p.id !== pkg.id))}
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipment Details */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Invoice Value
                </label>
                <input
                  type="number"
                  value={invoiceValue}
                  onChange={(e) => setInvoiceValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Product Type
                </label>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option>Non-Dox Commercial</option>
                  <option>CSB-V E-Commerce</option>
                  <option>Pharma Cold-Chain</option>
                  <option>Dox Documents</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option>INR (₹)</option>
                  <option>USD ($)</option>
                  <option>GBP (£)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              Calculate Live Rates
            </button>
          </form>

          {/* Right Column: Available Services */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-teal-600" /> Available Services ({filteredResults.length})
              </h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter carrier..."
                    className="pl-8 pr-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="price">Sort: Lowest Price</option>
                  <option value="carrier">Sort: Carrier Name</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              {filteredResults.map((rate) => (
                <div
                  key={rate.id}
                  className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-xs transition-all flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{rate.service}</span>
                      {rate.badge && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                          {rate.badge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                      <span className="font-semibold text-slate-700">{rate.carrier}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {rate.transitDays}
                      </span>
                      <span>ETA: {rate.eta}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-slate-900">
                        ₹{rate.totalPrice.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Base ₹{rate.basePrice.toLocaleString('en-IN')} + FSC ₹{rate.fuelSurcharge}
                      </div>
                    </div>
                    <button
                      onClick={() => handleBookNow(rate)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                    >
                      Book Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
