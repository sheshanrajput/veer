import { NextResponse } from 'next/server';
import { trackShipment as trackWithCourierKing } from '@/lib/providers/courierKingProvider';
import { trackShipment as trackWithTransitPL } from '@/lib/providers/transitPlProvider';

// Helper to check if M5C returned a valid payload
function isValidM5CResponse(data) {
  if (!data || data.length === 0) return false;
  const result = data[0];
  const messages = result.messages && result.messages[0];
  if (messages && messages.Response === "0") return false;
  return true;
}

// Helper to map CourierKing/TransitPL response format to M5C format
function mapUnifiedProviderToM5C(ckData) {
  const events = ckData.events || [];
  
  // Normalize status mapping
  const statusMap = {
    'pre_transit': 'Pre-Transit',
    'in_transit': 'In Transit',
    'out_for_delivery': 'Out for Delivery',
    'delivered': 'Delivered',
    'returned': 'Returned',
    'failed_attempt': 'Delivery Attempt Failed',
    'return_to_sender': 'Returned to Sender',
    'hold': 'On Hold',
    'failure': 'Failed Delivery'
  };
  const normalizedStatus = statusMap[String(ckData.status).toLowerCase()] || ckData.status;

  return {
    trackDetails: [
      {
        Awbno: ckData.trackingNumber,
        FwdAwbNo: ckData.forwardingNumber || '',
        FwdAwbUrl: ckData.forwardingUrl || '',
        Status: normalizedStatus,
        Sector: ckData.location,
        DeliveryDate: ckData.estimatedDelivery !== "TBD" ? ckData.estimatedDelivery : null,
        Consignee: ckData.consignee || '',
        Destination: ckData.destination || ckData.location,
        Shipdate: events[events.length - 1]?.timestamp || new Date().toISOString(),
        Service: "Express Cargo",
        Weight: ckData.weight ? `${ckData.weight} kg` : 'Standard'
      }
    ],
    Event: events.map(ev => {
      // Parse timestamp to Date and Time
      // Parse timestamp to Date and Time in local server timezone to avoid day shifts
      const now = new Date();
      const nowY = now.getFullYear();
      const nowM = String(now.getMonth() + 1).padStart(2, '0');
      const nowD = String(now.getDate()).padStart(2, '0');
      let eventDate = `${nowY}-${nowM}-${nowD}`;
      let eventTime = "12:00 PM";
      if (ev.timestamp) {
        const dt = new Date(ev.timestamp);
        if (!isNaN(dt.getTime())) {
          const year = dt.getFullYear();
          const month = String(dt.getMonth() + 1).padStart(2, '0');
          const day = String(dt.getDate()).padStart(2, '0');
          eventDate = `${year}-${month}-${day}`;
          eventTime = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else {
          const parts = String(ev.timestamp).split(' ');
          if (parts.length >= 2) {
            eventDate = parts[0];
            eventTime = parts.slice(1).join(' ');
          } else {
            eventDate = String(ev.timestamp);
          }
        }
      }
      return {
        EventDate: eventDate,
        EventTime: eventTime,
        Location: ev.location || "Transit Hub",
        EventDescription: ev.details || ev.status || "Shipment Update",
        EventCode: ev.status
      };
    })
  };
}

export async function POST(req) {
  try {
    const { trackingNumber } = await req.json();

    if (!trackingNumber) {
      return NextResponse.json({ error: 'Tracking number is required' }, { status: 400 });
    }

    // 1. Try M5C first
    console.log(`[Tracking API] Querying M5C for AWB: ${trackingNumber}`);
    let m5cData = null;
    let m5cSuccess = false;
    
    try {
      const m5cResponse = await fetch('http://apiv2.m5clogs.com/api/Track/GetTrackings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ValidateAccount: [
            {
              AccountCode: "GA4023",
              Username: "GA4023",
              Password: "GA4023@3445",
              AccessKey: "B332C0E6"
            }
          ],
          Awbno: trackingNumber
        }),
        signal: AbortSignal.timeout(6000) // 6 second timeout for fast failover
      });

      if (m5cResponse.ok) {
        const data = await m5cResponse.json();
        if (isValidM5CResponse(data)) {
          m5cData = data[0];
          m5cSuccess = true;
        }
      }
    } catch (err) {
      console.warn(`[Tracking API] M5C lookup failed or timed out:`, err.message);
    }

    if (m5cSuccess && m5cData) {
      console.log(`[Tracking API] Found records in M5C for AWB: ${trackingNumber}`);
      return NextResponse.json(m5cData);
    }

    // 2. Smart routing based on AWB prefix to minimize timeout delays
    const providers = [];
    if (trackingNumber.startsWith('9')) {
      providers.push({ name: 'CourierKing', track: trackWithCourierKing });
      providers.push({ name: 'TransitPL', track: trackWithTransitPL });
    } else {
      providers.push({ name: 'TransitPL', track: trackWithTransitPL });
      providers.push({ name: 'CourierKing', track: trackWithCourierKing });
    }

    for (const provider of providers) {
      console.log(`[Tracking API] Trying fallback provider: ${provider.name} for AWB: ${trackingNumber}`);
      const result = await provider.track(trackingNumber);
      if (result && result.success) {
        console.log(`[Tracking API] Found records in ${provider.name} for AWB: ${trackingNumber}`);
        const mappedResponse = mapUnifiedProviderToM5C(result);
        return NextResponse.json(mappedResponse);
      }
    }

    // 3. All failed
    console.warn(`[Tracking API] Tracking number ${trackingNumber} not found in any provider.`);
    return NextResponse.json({ error: 'Tracking number not found in any provider.' }, { status: 404 });

  } catch (error) {
    console.error('Tracking API error:', error);
    return NextResponse.json({ error: 'Failed to fetch tracking data' }, { status: 500 });
  }
}
