"use client";
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Search, ShieldAlert, ArrowLeft, Package, MapPin, Calendar, 
  Weight, Ruler, Tag, FileText, CheckCircle2, ChevronRight, HelpCircle, Plane
} from 'lucide-react';
import { apiService } from '@/services/api';
import TrackingTimeline from '@/components/TrackingTimeline';
import TrackingMap from '@/components/TrackingMap';
import CourierLoader from '@/components/CourierLoader';
import { CONTACT_INFO } from '@/constants';

function TrackingPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const numParam = searchParams.get('num') || '';

  const [trackingNumber, setTrackingNumber] = useState(numParam);
  const [loading, setLoading] = useState(false);
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState(null);

  const fetchTracking = async (number) => {
    if (!number.trim()) return;
    setLoading(true);
    setError(null);
    setShipment(null);
    
    // 1. Check Backend API Orders First (Billing ID or Local Tracking ID)
    let actualTrackingNumber = number;
    let localOrder = null;

    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const parsedOrders = await res.json();
        const searchParam = String(number).trim().replace(/^#/, '').toLowerCase();
        
        // Fallback: If the searchParam is found anywhere in the order object
        const localMatch = parsedOrders.find(o => {
            if (!o) return false;
            
            // Format ID for direct comparison
            const bIdStr = String(o.billingId || "").replace(/^#/, '').trim().toLowerCase();
            const bIdNum = String(Number(bIdStr));
            const sIdNum = String(Number(searchParam));
            
            // Check direct exact matches on ID
            if (bIdStr === searchParam || (bIdNum !== "nan" && bIdNum === sIdNum)) return true;
            if (String(o.trackingId || "").trim().toLowerCase() === searchParam) return true;
            
            return false;
          });
          
          if (localMatch) {
            localOrder = localMatch;
            if (localMatch.trackingId) {
               actualTrackingNumber = localMatch.trackingId;
            }
          }
      }
    } catch (e) {
      console.error("Error fetching orders from API for tracking", e);
    }
    
    // 2. Fetch from External API using the actualTrackingNumber
    try {
      const trackRes = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber: actualTrackingNumber })
      });
      
      if (trackRes.ok) {
        const trackData = await trackRes.json();
        
        // Map external API response to our shipment state
        const details = trackData.trackDetails?.[0];
        const events = trackData.Event || [];
        
        if (details) {
          const derivedStatus = details.Status || (events.length > 0 ? events[0].EventDescription : "Information Received");
          setShipment({
            trackingNumber: details.Awbno,
            forwardingNumber: details.FwdAwbNo || details.FwdNo || details.ForwardingNo || "",
            forwardingUrl: details.FwdAwbUrl || "",
            status: derivedStatus,
            currentLocation: details.Sector || details.Destination,
            estimatedDelivery: details.DeliveryDate ? new Date(details.DeliveryDate).toLocaleDateString() : "TBD",
            origin: details.Origin || (events.length > 0 ? events[events.length - 1].Location : "N/A"),
            customerName: details.CustomerName || '',
            receiver: details.Consignee || (localOrder ? localOrder.orderName : 'Unknown'),
            destination: details.Destination || (localOrder ? localOrder.mobile : 'Unknown'),
            bookedDate: details.Shipdate
              ? (/^\d{2}[\/\-]\d{2}[\/\-]\d{4}/.test(String(details.Shipdate).trim())
                  ? String(details.Shipdate).trim().split(' ')[0].replace(/-/g, '/')
                  : new Date(details.Shipdate).toLocaleDateString('en-GB'))
              : (localOrder ? localOrder.createdAt : "Unknown"),
            shipmentType: details.Service || "Standard",
            weight: details.Weight || "Standard",
            dimensions: "N/A",
            history: events.map(ev => {
              let displayDate = ev.EventDate || '';
              if (displayDate.includes('-')) {
                const parts = displayDate.split('-');
                if (parts.length === 3) {
                  // Convert YYYY-MM-DD to DD/MM/YYYY
                  displayDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
                }
              }
              return {
                date: displayDate,
                time: ev.EventTime,
                location: ev.Location,
                status: ev.EventDescription,
                remarks: ev.EventCode
              };
            })
          });
          setLoading(false);
          return; // Successfully fetched from external API!
        }
      }
    } catch(err) {
       console.error("External tracking failed:", err);
    }

    // 3. Fallback: If external tracking fails or no data, but we have a local order
    if (localOrder) {
      setShipment({
        trackingNumber: localOrder.trackingId || `BILL-${localOrder.billingId}`,
        status: localOrder.status,
        currentLocation: "Origin Facility",
        estimatedDelivery: "TBD",
        origin: "Admin Portal",
        receiver: localOrder.orderName,
        destination: localOrder.mobile,
        bookedDate: localOrder.createdAt,
        shipmentType: "Admin Order",
        weight: "Standard",
        dimensions: "N/A",
        history: [
          {
            date: localOrder.createdAt || "Unknown",
            time: "10:00",
            location: "System",
            status: localOrder.status || "Pending",
            remarks: localOrder.description || "Order processed via Admin Dashboard"
          }
        ]
      });
      setLoading(false);
      return;
    }

    
    // 2. Fallback to External API
    const { data, error: apiError } = await apiService.getTrackingDetails(number);
    
    // Inject debug info into the error message
    if (apiError) {
      setError(apiError + " | API STORAGE: Could not find " + number);
    } else {
      setShipment(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (numParam) {
      setTrackingNumber(numParam);
      fetchTracking(numParam);
    }
  }, [numParam]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      if (trackingNumber.trim() === numParam) {
        fetchTracking(trackingNumber.trim());
      } else {
        router.push(`/tracking?num=${trackingNumber.trim()}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* 1. PREMIUM HERO */}
      <section className="bg-dark text-white pt-36 pb-20 px-6 md:px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/30 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center gap-4">
          <span className="text-xs uppercase font-bold text-secondary tracking-widest bg-white/5 px-3.5 py-1.5 rounded-full">
            Real-Time Tracking Console
          </span>
          <h1 className="font-heading font-black text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white tracking-tight">
            Track Your Shipment
          </h1>
          <p className="text-white/60 text-sm md:text-base max-w-lg leading-relaxed">
            Monitor the exact location, dispatch flight routes, and customs checkpoints of your global parcels.
          </p>

          {/* Search Bar Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-2xl mt-8" suppressHydrationWarning>
            <div className="relative flex items-center bg-white/10 border border-white/10 rounded-2xl p-2 backdrop-blur-md">
              <Search className="w-5 h-5 text-white/40 ml-3" />
              <input
                type="text"
                placeholder="Enter Tracking ID or Billing ID (e.g. 001)"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="w-full bg-transparent border-0 outline-none text-white placeholder-white/40 px-3 py-3 font-mono text-sm"
                suppressHydrationWarning
              />
              <button
                type="submit"
                className="btn-primary py-2.5 px-6 shrink-0 rounded-xl"
                suppressHydrationWarning
              >
                Track Now
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. MAIN LOGISTICS BOARD */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 mt-12 relative z-20">
        
        {/* Premium Skeleton Loading State */}
        {loading && (
          <div className="flex flex-col gap-8 max-w-7xl mx-auto py-6">
            {/* Courier animated loader */}
            <div className="glass-card rounded-[28px] p-8 flex justify-center items-center">
              <CourierLoader size="lg" />
            </div>

            <div className="flex flex-col gap-8 animate-pulse opacity-40 pointer-events-none">
              {/* Banner Skeleton */}
              <div className="glass-card rounded-[28px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-black/[0.06] shrink-0" />
                <div className="space-y-2">
                  <div className="h-2.5 w-24 bg-black/[0.06] rounded-full" />
                  <div className="h-6 w-36 bg-black/[0.08] rounded-lg" />
                  <div className="h-2 w-28 bg-black/[0.04] rounded-full" />
                </div>
              </div>
              <div className="flex flex-wrap gap-8">
                <div className="space-y-2">
                  <div className="h-2.5 w-20 bg-black/[0.06] rounded-full" />
                  <div className="h-4 w-28 bg-black/[0.08] rounded-md" />
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-24 bg-black/[0.06] rounded-full" />
                  <div className="h-4 w-28 bg-black/[0.08] rounded-md" />
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-24 bg-black/[0.06] rounded-full" />
                  <div className="h-4 w-28 bg-black/[0.08] rounded-md" />
                </div>
              </div>
            </div>

            {/* Timeline Skeleton */}
            <div className="glass-card rounded-[28px] p-6 md:p-8 space-y-6">
              <div className="h-3 w-40 bg-black/[0.06] rounded-full" />
              <div className="flex justify-between items-center relative py-4">
                <div className="absolute left-0 right-0 h-1 bg-black/[0.04] z-0" />
                <div className="w-6 h-6 rounded-full bg-black/[0.08] border-4 border-white z-10" />
                <div className="w-6 h-6 rounded-full bg-black/[0.06] border-4 border-white z-10" />
                <div className="w-6 h-6 rounded-full bg-black/[0.06] border-4 border-white z-10" />
                <div className="w-6 h-6 rounded-full bg-black/[0.06] border-4 border-white z-10" />
                <div className="w-6 h-6 rounded-full bg-black/[0.04] border-4 border-white z-10" />
              </div>
            </div>

            {/* Grid Columns Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* Left Column: Specifications Card */}
              <div className="lg:col-span-6 glass-card rounded-[28px] p-6 md:p-8 flex flex-col justify-between">
                <div className="h-5 w-44 bg-black/[0.08] rounded-lg mb-8" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-10 h-10 rounded-xl bg-black/[0.06] shrink-0" />
                      <div className="space-y-2 w-full">
                        <div className="h-2.5 w-16 bg-black/[0.06] rounded-full" />
                        <div className="h-4 w-3/4 bg-black/[0.08] rounded-md" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Route Map Skeleton */}
              <div className="lg:col-span-6 w-full bg-dark-light rounded-[24px] border border-white/5 p-6 md:p-8 flex flex-col justify-center min-h-[300px]">
                <div className="flex items-center justify-between w-full gap-4 relative py-8">
                  {/* Origin */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10" />
                    <div className="h-2.5 w-10 bg-white/10 rounded-full mt-2" />
                    <div className="h-3 w-16 bg-white/20 rounded-md mt-1" />
                  </div>
                  {/* Flight line */}
                  <div className="flex-1 h-0.5 border-t-2 border-dashed border-white/10" />
                  {/* Destination */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10" />
                    <div className="h-2.5 w-14 bg-white/10 rounded-full mt-2" />
                    <div className="h-3 w-16 bg-white/20 rounded-md mt-1" />
                  </div>
                </div>
              </div>

            </div>

            {/* Scan History Table Skeleton */}
            <div className="glass-card rounded-[28px] p-6 md:p-8 space-y-6">
              <div className="h-5 w-44 bg-black/[0.08] rounded-lg" />
              <div className="space-y-4 pt-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-3 border-b border-black/[0.02] last:border-0 gap-4">
                    <div className="h-4 w-1/4 bg-black/[0.06] rounded-md" />
                    <div className="h-4 w-1/4 bg-black/[0.08] rounded-md" />
                    <div className="h-4 w-1/6 bg-black/[0.06] rounded-md" />
                    <div className="h-4 w-1/4 bg-black/[0.04] rounded-md" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

        {/* Not Found State */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card max-w-2xl mx-auto p-10 text-center rounded-[32px] flex flex-col items-center gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-error/10 flex items-center justify-center text-error border border-error/20">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-2xl text-dark">Shipment Not Found</h2>
              <p className="text-dark/60 text-sm mt-2 max-w-md leading-relaxed">
                We couldn't retrieve records for <code className="font-mono text-primary font-bold">{trackingNumber}</code>. 
              </p>
              {typeof error === "string" && (
                <div className="text-error/80 text-xs mt-4 max-w-md leading-relaxed border border-error/20 bg-error/5 p-4 rounded-lg break-all">
                  <p className="font-bold mb-2 text-error">DEBUG INFO: {error}</p>
                  {error.includes("EMPTY/NULL") && (
                    <div className="mt-2 text-dark/70 bg-white/50 p-2 rounded">
                      <strong className="text-dark">Why is this happening?</strong><br/>
                      The browser's local database is completely empty on this tab. This happens if:
                      <ul className="list-disc pl-4 mt-1">
                        <li>You are testing the Admin panel in an <b>Incognito/Private window</b>, but tracking in a normal window (they do not share data).</li>
                        <li>You are using <b>127.0.0.1:3000</b> for Admin and <b>localhost:3000</b> for Tracking (these are treated as different websites).</li>
                        <li>Your browser's security settings are blocking cross-tab storage.</li>
                      </ul>
                      <br/>
                      <b>Quick Fix:</b> Open the Admin panel in a new tab <i>right next to this one</i> in the exact same browser window, create the order, and try again!
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Direct Support details */}
            <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-black/[0.04]">
              <div className="text-left">
                <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Ahmedabad Desk</span>
                <p className="text-sm font-semibold text-dark mt-0.5">{CONTACT_INFO.phone}</p>
              </div>
              <div className="text-left">
                <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Email Inquiry</span>
                <p className="text-sm font-semibold text-dark mt-0.5">{CONTACT_INFO.email}</p>
              </div>
            </div>

            <button
              onClick={() => {
                setTrackingNumber('');
                router.push('/tracking');
                setError(null);
              }}
              className="btn-outline w-full flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Reset Console & Try Again
            </button>
          </motion.div>
        )}

        {/* Found State details */}
        {shipment && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-8"
          >
            
            {/* Status Summary Banner */}
            <div className="glass-card rounded-[28px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shrink-0">
                  <Package className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Consignment Number</span>
                  <h2 className="font-numbers font-black text-2xl text-dark leading-tight">{shipment.trackingNumber}</h2>
                  <div className="text-xs text-dark/50 mt-1.5 font-semibold">
                    Forwarding No:{" "}
                    {shipment.forwardingNumber ? (() => {
                      const fwdNos = String(shipment.forwardingNumber).split('|');
                      const fwdUrls = shipment.forwardingUrl ? String(shipment.forwardingUrl).split('|') : [];
                      
                      return (
                        <span className="inline-flex flex-wrap items-center gap-2 ml-1">
                          {fwdNos.map((no, idx) => {
                            const url = fwdUrls[idx] || '';
                            return (
                              <span key={idx} className="inline-flex items-center">
                                {idx > 0 && <span className="text-dark/40 mr-2">,</span>}
                                {url ? (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary text-sm font-black hover:underline inline-flex items-center gap-0.5"
                                  >
                                    {no}
                                    <span className="text-xs font-normal">↗</span>
                                  </a>
                                ) : (
                                  <span className="text-primary text-sm font-black">{no}</span>
                                )}
                              </span>
                            );
                          })}
                        </span>
                      );
                    })() : (
                      <span className="text-amber-600 font-medium italic ml-1">Pending / Not provided by API</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-8">
                <div>
                  <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Current Status</span>
                  <p className="text-base font-heading font-bold text-primary mt-0.5">{shipment.status}</p>
                </div>
                <div>
                  <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Last Scanned Node</span>
                  <p className="text-base font-heading font-bold text-dark mt-0.5">{shipment.currentLocation}</p>
                </div>
                {shipment.estimatedDelivery && shipment.estimatedDelivery !== "TBD" && (
                  <div>
                    <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Est. Delivery</span>
                    <p className="text-base font-heading font-bold text-success mt-0.5">{shipment.estimatedDelivery}</p>
                  </div>
                )}
              </div>
            </div>


            {/* Timeline component */}
            <div className="glass-card rounded-[28px] p-6 md:p-8">
              <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider mb-6 block">Transit Milestone Timeline</span>
              <TrackingTimeline currentStatus={shipment.status} />
            </div>

            {/* Two Column details: Metadata vs Map */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* Left Column: Shipment Specs */}
              <div className="lg:col-span-6 glass-card rounded-[28px] p-6 md:p-8">
                <h3 className="font-heading font-bold text-xl text-dark mb-6">Consignment Specifications</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Sender details */}
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Shipper Location</span>
                      <p className="text-sm font-semibold text-dark mt-0.5">{shipment.origin}</p>
                    </div>
                  </div>

                  {/* Receiver details */}
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Recipient Name & Zone</span>
                      <p className="text-sm font-semibold text-dark mt-0.5">{shipment.receiver}</p>
                      <p className="text-xs text-dark/50 mt-0.5">{shipment.destination}</p>
                    </div>
                  </div>

                  {/* Dates details */}
                  <div className="flex gap-3">
                    <Calendar className="w-5 h-5 text-dark/60 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Booking Date</span>
                      <p className="text-sm font-semibold text-dark mt-0.5">{shipment.bookedDate}</p>
                    </div>
                  </div>

                  {/* Type details */}
                  <div className="flex gap-3">
                    <Tag className="w-5 h-5 text-dark/60 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-dark/40 uppercase font-bold tracking-wider">Shipment Mode</span>
                      <p className="text-sm font-semibold text-dark mt-0.5">{shipment.shipmentType}</p>
                    </div>
                  </div>





                </div>


              </div>

              {/* Right Column: Live Map */}
              <div className="lg:col-span-6">
                <TrackingMap shipmentData={shipment} />
              </div>

            </div>

            {/* Tracking Scan History Table */}
            <div className="glass-card rounded-[28px] overflow-hidden p-6 md:p-8">
              <h3 className="font-heading font-bold text-xl text-dark mb-6">Scan Operations History</h3>
              {/* Desktop Table View (hidden on mobile) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.04]">
                      <th className="py-4 text-xs font-bold uppercase tracking-wider text-dark/40">Event Date</th>
                      <th className="py-4 text-xs font-bold uppercase tracking-wider text-dark/40">Event Time</th>
                      <th className="py-4 text-xs font-bold uppercase tracking-wider text-dark/40">Node Location</th>
                      <th className="py-4 text-xs font-bold uppercase tracking-wider text-dark/40">Transit Milestone</th>
                      <th className="py-4 text-xs font-bold uppercase tracking-wider text-dark/40">Remarks / Scanned Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(shipment.history || []).map((row, index) => (
                      <tr key={index} className="border-b border-black/[0.02] last:border-0 hover:bg-black/[0.005] transition-colors">
                        <td className="py-4 text-sm font-medium text-dark font-numbers whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="py-4 text-sm font-medium text-dark/70 font-numbers whitespace-nowrap">
                          {row.time}
                        </td>
                        <td className="py-4 text-sm font-bold text-dark flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                          {row.location}
                        </td>
                        <td className="py-4 text-sm">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                            row.status === "Delivered"
                              ? "bg-success/10 text-success"
                              : "bg-primary/10 text-primary"
                          }`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="py-4 text-xs text-dark/60 leading-relaxed max-w-xs">{row.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List View (hidden on desktop) */}
              <div className="block md:hidden space-y-4">
                {(shipment.history || []).map((row, index) => (
                  <div 
                    key={index} 
                    className="p-4 rounded-2xl bg-black/[0.015] border border-black/[0.04] flex flex-col gap-3"
                  >
                    {/* Location and Status badge */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-dark">
                        <MapPin className="w-4 h-4 text-primary shrink-0" />
                        <span>{row.location}</span>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        row.status === "Delivered"
                          ? "bg-success/10 text-success"
                          : "bg-primary/10 text-primary"
                      }`}>
                        {row.status}
                      </span>
                    </div>

                    {/* Description and Date */}
                    <div className="flex flex-col gap-1 pt-2 border-t border-black/[0.03]">
                      <p className="text-xs text-dark/80 font-medium leading-relaxed">{row.remarks}</p>
                      <div className="text-[10px] font-semibold text-dark/40 font-numbers mt-1">
                        {row.date} <span className="font-normal">{row.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}

      </section>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-dark text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Initializing tracking console...</p>
        </div>
      </div>
    }>
      <TrackingPageContent />
    </Suspense>
  );
}
