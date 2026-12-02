"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  User,
  MapPin,
  Upload,
  BookmarkPlus,
  Search,
  Calculator,
  Printer,
  CheckCircle2,
  Plus,
  Trash2,
  Package,
  FileSpreadsheet,
  Sparkles,
} from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { usePartner } from '@/context/PartnerContext';
import { PIN_LOOKUP_DB, calculateCourierRates } from '@/data/partnerMockData';

export default function NewBookingPage() {
  const router = useRouter();
  const {
    activeCompany,
    addressBook,
    saveAddress,
    createOrder,
    setLabelModalOrder,
    ratePrefill,
    setRatePrefill,
  } = usePartner();

  // Top Row
  const [customerRef, setCustomerRef] = useState('PO-2026-884');
  const [originHub, setOriginHub] = useState(activeCompany.defaultHub);
  const [product, setProduct] = useState('Non-Dox Commercial');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));

  // Shipper
  const [shipper, setShipper] = useState({
    name: 'Siddharth Shah',
    company: activeCompany.name,
    phone: '+91 98250 11223',
    email: 'dispatch@apexexports.in',
    pincode: '380054',
    city: 'Ahmedabad',
    state: 'Gujarat',
    address: '402 Titanium Square, Thaltej Cross Road',
    kycFile: 'GST_Certificate_Verified.pdf',
  });

  // Consignee
  const [consignee, setConsignee] = useState({
    name: 'Elena Vance',
    company: 'Vance Retail Ltd.',
    phone: '+44 20 7946 0921',
    email: 'receiving@vanceretail.co.uk',
    country: 'United Kingdom',
    pincode: 'EC2N 4BQ',
    city: 'London',
    state: 'Greater London',
    address: '22 Bishopsgate, Level 8',
  });

  // Parcels (Dynamic)
  const [parcels, setParcels] = useState([
    { id: 1, l: 40, w: 30, h: 25, actualWt: 5.5 },
  ]);

  // Invoice Items (Dynamic)
  const [invoiceType, setInvoiceType] = useState('Commercial');
  const [hsCode, setHsCode] = useState('6204.42.00');
  const [items, setItems] = useState([
    { id: 1, boxNo: '1', description: 'Cotton Apparel Samples', qty: 10, rate: 450 },
  ]);

  // Rates
  const [rates, setRates] = useState([]);
  const [selectedRateId, setSelectedRateId] = useState(null);

  // Consume Rate Calculator prefill if present
  useEffect(() => {
    if (ratePrefill) {
      setConsignee((prev) => ({
        ...prev,
        country: ratePrefill.destCountry || prev.country,
        pincode: ratePrefill.destPin || prev.pincode,
      }));
      if (ratePrefill.productType) setProduct(ratePrefill.productType);
      if (Array.isArray(ratePrefill.packages) && ratePrefill.packages.length > 0) {
        setParcels(
          ratePrefill.packages.map((p, idx) => ({
            id: idx + 1,
            l: Number(p.l) || 30,
            w: Number(p.w) || 20,
            h: Number(p.h) || 20,
            actualWt: Number(p.weight) || 2,
          }))
        );
      }
      if (ratePrefill.selectedRate) {
        setRates([ratePrefill.selectedRate]);
        setSelectedRateId(ratePrefill.selectedRate.id);
      }
      setRatePrefill(null);
    }
  }, [ratePrefill, setRatePrefill]);

  const weightSummary = useMemo(() => {
    const pieces = parcels.length;
    const actual = parcels.reduce((s, p) => s + Number(p.actualWt || 0), 0);
    const volumetric = parcels.reduce(
      (s, p) => s + ((Number(p.l || 0) * Number(p.w || 0) * Number(p.h || 0)) / 5000),
      0
    );
    const chargeable = Math.max(actual, volumetric);
    return {
      pieces,
      actual: Number(actual.toFixed(2)),
      volumetric: Number(volumetric.toFixed(2)),
      chargeable: Number(chargeable.toFixed(2)),
    };
  }, [parcels]);

  const invoiceTotal = useMemo(() => {
    return items.reduce((sum, it) => sum + Number(it.qty || 0) * Number(it.rate || 0), 0);
  }, [items]);

  const handlePinLookup = (type, pin) => {
    const match = PIN_LOOKUP_DB[pin.trim().toUpperCase()] || PIN_LOOKUP_DB[pin.trim()];
    if (match) {
      if (type === 'shipper') {
        setShipper((s) => ({ ...s, city: match.city, state: match.state }));
      } else {
        setConsignee((c) => ({ ...c, city: match.city, state: match.state, country: match.country }));
      }
      toast.success(`PIN/Postal ${pin} resolved to ${match.city}, ${match.country}`);
    } else {
      toast('Postal code not in local cache — enter city manually', { icon: 'ℹ️' });
    }
  };

  const handleFillAddress = (type, addrId) => {
    const found = addressBook.find((a) => a.id === addrId);
    if (!found) return;
    if (type === 'shipper') {
      setShipper((s) => ({
        ...s,
        name: found.name,
        company: found.company,
        phone: found.phone,
        email: found.email,
        pincode: found.pincode,
        city: found.city,
        state: found.state,
        address: found.address,
      }));
    } else {
      setConsignee({
        name: found.name,
        company: found.company,
        phone: found.phone,
        email: found.email,
        country: found.country,
        pincode: found.pincode,
        city: found.city,
        state: found.state,
        address: found.address,
      });
    }
    toast.success(`Auto-filled ${found.label}`);
  };

  const handleCheckRates = () => {
    const computed = calculateCourierRates({
      destCountry: consignee.country,
      weight: weightSummary.chargeable,
      productType: product,
    });
    setRates(computed);
    setSelectedRateId(computed[0]?.id || null);
    toast.success(`Fetched ${computed.length} live carrier rates`);
  };

  const handleCreateAwb = (andPrint = false) => {
    const chosen = rates.find((r) => r.id === selectedRateId);
    if (!chosen) {
      toast.error('Please click Check Rates and select a service first');
      return;
    }
    const created = createOrder({
      bookingDate,
      customerName: `${consignee.name} (${consignee.company})`,
      customerPhone: consignee.phone,
      product,
      service: chosen.service,
      origin: originHub.split(' - ')[0],
      destination: `${consignee.city}, ${consignee.country}`,
      destinationCountry: consignee.country,
      weight: weightSummary.chargeable,
      pieces: weightSummary.pieces,
      amount: chosen.totalPrice,
    });

    if (andPrint) {
      setLabelModalOrder(created);
    } else {
      router.push('/partner/orders');
    }
  };

  const shipperAddresses = addressBook.filter((a) => a.type === 'shipper');
  const consigneeAddresses = addressBook.filter((a) => a.type === 'consignee');

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-900">New Booking (Create AWB)</h1>
            <p className="text-[11px] text-slate-500">
              Fill shipment details, check live route tariffs &amp; generate instant Air Waybill
            </p>
          </div>
        </div>

        {/* Top Row: Reference, Origin Hub, Product, Booking Date */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Customer Reference
            </label>
            <input
              type="text"
              value={customerRef}
              onChange={(e) => setCustomerRef(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Origin Hub
            </label>
            <select
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            >
              <option>AMD - Ahmedabad Hub</option>
              <option>BOM - Mumbai Hub</option>
              <option>DEL - Delhi NCR Hub</option>
              <option>BLR - Bengaluru Hub</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Product Type
            </label>
            <select
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            >
              <option>Non-Dox Commercial</option>
              <option>CSB-V E-Commerce</option>
              <option>CSB-IV Gift / Sample</option>
              <option>Dox Documents</option>
              <option>Pharma Cold-Chain</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Booking Date
            </label>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Three-Column Layout: Shipper | Consignee | Sticky Available Services */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Shipper Details */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-600" /> Shipper Details
              </h2>
              <div className="flex items-center gap-1.5">
                <select
                  onChange={(e) => handleFillAddress('shipper', e.target.value)}
                  defaultValue=""
                  className="text-[11px] bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md px-2 py-0.5 font-medium"
                >
                  <option value="" disabled>Address Book</option>
                  {shipperAddresses.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    saveAddress({
                      type: 'shipper',
                      label: `${shipper.company.slice(0, 14)} (${shipper.city})`,
                      ...shipper,
                      country: 'India',
                    })
                  }
                  title="Save to Address Book"
                  className="p-1 rounded-md text-teal-600 hover:bg-teal-50"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                placeholder="Contact Name"
                value={shipper.name}
                onChange={(e) => setShipper({ ...shipper, name: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={shipper.company}
                onChange={(e) => setShipper({ ...shipper, company: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Phone"
                value={shipper.phone}
                onChange={(e) => setShipper({ ...shipper, phone: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <input
                type="email"
                placeholder="Email"
                value={shipper.email}
                onChange={(e) => setShipper({ ...shipper, email: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <div className="col-span-2 flex gap-1.5">
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={shipper.pincode}
                  onChange={(e) => setShipper({ ...shipper, pincode: e.target.value })}
                  className="w-28 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handlePinLookup('shipper', shipper.pincode)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                >
                  <Search className="w-3 h-3" /> Lookup
                </button>
                <input
                  type="text"
                  placeholder="City"
                  value={shipper.city}
                  onChange={(e) => setShipper({ ...shipper, city: e.target.value })}
                  className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <input
                type="text"
                placeholder="Street Address"
                value={shipper.address}
                onChange={(e) => setShipper({ ...shipper, address: e.target.value })}
                className="col-span-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="pt-1">
              <label className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-600 truncate">
                  <Upload className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  KYC: <span className="font-semibold text-slate-800 truncate">{shipper.kycFile}</span>
                </span>
                <span className="text-indigo-600 font-semibold shrink-0 ml-2">Change</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setShipper({ ...shipper, kycFile: f.name });
                      toast.success(`KYC attached: ${f.name}`);
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* Consignee Details */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-600" /> Consignee Details
              </h2>
              <div className="flex items-center gap-1.5">
                <select
                  onChange={(e) => handleFillAddress('consignee', e.target.value)}
                  defaultValue=""
                  className="text-[11px] bg-teal-50 text-teal-700 border border-teal-200 rounded-md px-2 py-0.5 font-medium"
                >
                  <option value="" disabled>Address Book</option>
                  {consigneeAddresses.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    saveAddress({
                      type: 'consignee',
                      label: `${consignee.company.slice(0, 14)} (${consignee.city})`,
                      ...consignee,
                    })
                  }
                  title="Save to Address Book"
                  className="p-1 rounded-md text-teal-600 hover:bg-teal-50"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                placeholder="Consignee Name"
                value={consignee.name}
                onChange={(e) => setConsignee({ ...consignee, name: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Company"
                value={consignee.company}
                onChange={(e) => setConsignee({ ...consignee, company: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Phone"
                value={consignee.phone}
                onChange={(e) => setConsignee({ ...consignee, phone: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <input
                type="email"
                placeholder="Email"
                value={consignee.email}
                onChange={(e) => setConsignee({ ...consignee, email: e.target.value })}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <select
                value={consignee.country}
                onChange={(e) => setConsignee({ ...consignee, country: e.target.value })}
                className="col-span-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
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
              <div className="col-span-2 flex gap-1.5">
                <input
                  type="text"
                  placeholder="Postal / ZIP"
                  value={consignee.pincode}
                  onChange={(e) => setConsignee({ ...consignee, pincode: e.target.value })}
                  className="w-28 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handlePinLookup('consignee', consignee.pincode)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                >
                  <Search className="w-3 h-3" /> Lookup
                </button>
                <input
                  type="text"
                  placeholder="City"
                  value={consignee.city}
                  onChange={(e) => setConsignee({ ...consignee, city: e.target.value })}
                  className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <input
                type="text"
                placeholder="Street Address"
                value={consignee.address}
                onChange={(e) => setConsignee({ ...consignee, address: e.target.value })}
                className="col-span-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Right Sticky Card: Available Services */}
          <div className="lg:col-span-4 lg:sticky lg:top-2 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Available Services
                </h2>
                <p className="text-[10px] text-slate-500">
                  Chargeable Wt: <strong className="text-slate-800">{weightSummary.chargeable} KG</strong> ({weightSummary.pieces} pcs)
                </p>
              </div>
              <button
                type="button"
                onClick={handleCheckRates}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                Check Rates
              </button>
            </div>

            {rates.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 bg-slate-50/70 rounded-lg border border-dashed border-slate-200">
                Click <strong>Check Rates</strong> to fetch live carrier tariffs for{' '}
                <span className="font-semibold text-slate-700">{consignee.country}</span>.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                {rates.map((r) => {
                  const selected = r.id === selectedRateId;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRateId(r.id)}
                      className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600/30'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 truncate">{r.service}</span>
                          {r.badge && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-teal-100 text-teal-800">
                              {r.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {r.carrier} • {r.transitDays}
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <div className="text-xs font-bold text-slate-900">₹{r.totalPrice.toLocaleString('en-IN')}</div>
                        <div className="text-[9px] text-slate-400">Incl. FSC</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleCreateAwb(false)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-indigo-600 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Create AWB
              </button>
              <button
                type="button"
                onClick={() => handleCreateAwb(true)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Create &amp; Print
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Row: Two-Column (Package & Weight | Shipment Invoice) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Package & Weight */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-indigo-600" /> Package &amp; Weight
              </h2>
              <button
                type="button"
                onClick={() =>
                  setParcels((prev) => [...prev, { id: Date.now(), l: 30, w: 25, h: 20, actualWt: 3.0 }])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="w-3.5 h-3.5" /> Add Parcel
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200/80 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block">Pieces</span>
                <span className="font-bold text-slate-900">{weightSummary.pieces}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Actual Wt</span>
                <span className="font-bold text-slate-900">{weightSummary.actual} kg</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Volumetric</span>
                <span className="font-bold text-slate-900">{weightSummary.volumetric} kg</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Chargeable</span>
                <span className="font-bold text-teal-700">{weightSummary.chargeable} kg</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] uppercase text-slate-500 border-b border-slate-100">
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 px-1">L (cm)</th>
                    <th className="py-1.5 px-1">W (cm)</th>
                    <th className="py-1.5 px-1">H (cm)</th>
                    <th className="py-1.5 px-1">Actual (kg)</th>
                    <th className="py-1.5 pl-1 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parcels.map((p, idx) => (
                    <tr key={p.id}>
                      <td className="py-1.5 pr-2 font-semibold text-slate-500">{idx + 1}</td>
                      {['l', 'w', 'h', 'actualWt'].map((field) => (
                        <td key={field} className="py-1.5 px-1">
                          <input
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={p[field]}
                            onChange={(e) =>
                              setParcels((prev) =>
                                prev.map((row) =>
                                  row.id === p.id ? { ...row, [field]: e.target.value } : row
                                )
                              )
                            }
                            className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                      ))}
                      <td className="py-1.5 pl-1 text-right">
                        {parcels.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setParcels((prev) => prev.filter((row) => row.id !== p.id))}
                            className="p-1 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Shipment Invoice */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600" /> Shipment Invoice
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <select
                  value={invoiceType}
                  onChange={(e) => setInvoiceType(e.target.value)}
                  className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-[11px] font-medium"
                >
                  <option>Commercial</option>
                  <option>CSB-IV</option>
                  <option>CSB-V</option>
                </select>
                <input
                  type="text"
                  value={hsCode}
                  onChange={(e) => setHsCode(e.target.value)}
                  placeholder="HS Code"
                  className="w-24 px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-[11px] font-mono"
                />
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      { id: Date.now(), boxNo: '1', description: '', qty: 1, rate: 0 },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 hover:text-teal-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Another Item
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] uppercase text-slate-500 border-b border-slate-100">
                    <th className="py-1.5 pr-1">Box</th>
                    <th className="py-1.5 px-1">Description</th>
                    <th className="py-1.5 px-1">Qty</th>
                    <th className="py-1.5 px-1">Rate (₹)</th>
                    <th className="py-1.5 px-1 text-right">Amount</th>
                    <th className="py-1.5 pl-1"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it) => {
                    const amt = Number(it.qty || 0) * Number(it.rate || 0);
                    return (
                      <tr key={it.id}>
                        <td className="py-1.5 pr-1">
                          <input
                            type="text"
                            value={it.boxNo}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((r) => (r.id === it.id ? { ...r, boxNo: e.target.value } : r))
                              )
                            }
                            className="w-10 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            placeholder="Item description"
                            value={it.description}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((r) => (r.id === it.id ? { ...r, description: e.target.value } : r))
                              )
                            }
                            className="w-full min-w-[120px] px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <input
                            type="number"
                            min="1"
                            value={it.qty}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((r) => (r.id === it.id ? { ...r, qty: e.target.value } : r))
                              )
                            }
                            className="w-14 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <input
                            type="number"
                            min="0"
                            value={it.rate}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((r) => (r.id === it.id ? { ...r, rate: e.target.value } : r))
                              )
                            }
                            className="w-20 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-1 text-right font-semibold text-slate-800 whitespace-nowrap">
                          ₹{amt.toLocaleString('en-IN')}
                        </td>
                        <td className="py-1.5 pl-1 text-right">
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setItems((prev) => prev.filter((r) => r.id !== it.id))}
                              className="p-1 text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Total Declared Invoice Value ({invoiceType})</span>
              <span className="text-sm font-bold text-indigo-700">₹{invoiceTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
