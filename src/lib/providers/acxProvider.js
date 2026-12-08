import axios from 'axios';

let cachedToken = null;
let tokenFetchedAt = 0;
const TOKEN_TTL_MS = 1000 * 60 * 30; // 30 minutes

/**
 * Authenticate against ACX / TrackMate+ API and retrieve session token.
 * Endpoint: POST https://online.acxintl.in/docket_api/get_token
 */
export async function getAcxToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() - tokenFetchedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  const companyId = Number(process.env.ACX_COMPANY_ID || 60);
  const email = process.env.ACX_EMAIL || 'VEERINTLCOURIER@GMAIL.COM';
  const password = process.env.ACX_PASSWORD || 'vee@123';

  try {
    const response = await axios.post(
      'https://online.acxintl.in/docket_api/get_token',
      {
        company_id: companyId,
        email,
        password,
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 8000,
      }
    );

    const token = response?.data?.data?.token || response?.data?.token || null;
    if (response?.data?.success && token) {
      cachedToken = token;
      tokenFetchedAt = Date.now();
      return token;
    }

    return null;
  } catch (error) {
    console.error('[ACX Provider] get_token failed:', error.message);
    return null;
  }
}

function normalizeAcxStatus(rawStatus = '') {
  const s = String(rawStatus).toLowerCase();
  if (s.includes('deliver')) return 'delivered';
  if (s.includes('out for delivery') || s.includes('ofd')) return 'out_for_delivery';
  if (s.includes('hold')) return 'hold';
  if (s.includes('return') || s.includes('rto')) return 'returned';
  if (s.includes('fail') || s.includes('undeliver')) return 'failure';
  return 'in_transit';
}

function formatDateDDMMYYYY(rawDate) {
  const str = String(rawDate || '').trim();
  if (!str) return '';
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  const dmy = str.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})/);
  if (dmy) return `${dmy[1]}/${dmy[2]}/${dmy[3]}`;
  return str;
}

function parseAcxTrackingPayload(raw, trackingNumber) {
  if (!raw) return null;

  const root = Array.isArray(raw) ? raw[0] : raw?.value?.[0] || raw;
  if (!root || root.errors === true || root.success === false || root.status === false) {
    return null;
  }

  // Build key-value map from `docket_info` array of [key, value] pairs
  const infoMap = {};
  if (Array.isArray(root.docket_info)) {
    for (const pair of root.docket_info) {
      if (Array.isArray(pair) && pair.length >= 2) {
        infoMap[String(pair[0]).trim()] = String(pair[1] ?? '').trim();
      }
    }
  }

  const rawEvents =
    root.docket_events ||
    root.events ||
    root.Event ||
    root.tracking_history ||
    [];

  const hasDetails =
    root.tracking_no ||
    infoMap['AWB No.'] ||
    rawEvents.length > 0;

  if (!hasDetails) return null;

  const events = rawEvents.map((ev) => {
    const eventAt = String(ev.event_at || ev.created_at || ev.timestamp || '').trim();
    let eventDate = formatDateDDMMYYYY(ev.event_date || ev.EventDate || '');
    let eventTime = String(ev.event_time || ev.EventTime || '').trim();

    if (eventAt) {
      const parts = eventAt.split(/\s+/);
      if (!eventDate && parts[0]) {
        eventDate = formatDateDDMMYYYY(parts[0]);
      }
      if (!eventTime && parts[1]) {
        eventTime = parts[1].slice(0, 5); // HH:MM
      }
    }

    const location = ev.event_location || ev.EventLocation || ev.location || 'Transit Hub';
    const details = ev.event_description || ev.EventDescription || ev.description || 'Shipment Update';

    return {
      status: ev.event_state || ev.status || details,
      location,
      details,
      eventDate,
      eventTime,
      timestamp: `${eventDate} ${eventTime}`.trim(),
    };
  });

  const rawStatus = infoMap['Status'] || root.status || events[0]?.details || 'In Transit';
  const destination =
    infoMap['Destination'] ||
    infoMap['Consignee Country'] ||
    root.destination ||
    '';
  const origin =
    infoMap['Shipper City'] ||
    infoMap['Origin Hub'] ||
    infoMap['Origin'] ||
    events[events.length - 1]?.location ||
    '';
  const consignee = infoMap['Consignee Name'] || infoMap['Consignee Company'] || '';
  const customerName = infoMap['Customer Name'] || infoMap['Shipper Company'] || '';
  const bookingDate = formatDateDDMMYYYY(infoMap['Booking Date'] || events[events.length - 1]?.eventDate || '');

  return {
    success: true,
    courier: 'ACX International',
    trackingNumber: String(root.tracking_no || infoMap['AWB No.'] || trackingNumber),
    forwardingNumber: root.forwarding_no || infoMap['Forwarding No.'] || '',
    forwardingUrl: root.forwarding_url || '',
    status: normalizeAcxStatus(rawStatus),
    rawStatus,
    origin,
    location: destination || events[0]?.location || '',
    consignee,
    customerName,
    destination,
    bookingDate,
    estimatedDelivery: root.expected_datetime || 'TBD',
    weight: root.chargeable_weight || '',
    pieces: Number(root.pcs || 1),
    service: infoMap['Service Code'] || 'Express Cargo',
    events,
  };
}

/**
 * Fetch and track shipment via ACX / TrackMate+ Tracking API.
 * Endpoint: http://admin.acxintl.in/api/tracking_api/get_tracking_data
 */
export async function trackShipment(trackingNumber, customerCode) {
  const cleanAwb = String(trackingNumber || '').trim();
  if (!cleanAwb) return null;

  const companyId = process.env.ACX_COMPANY_ID || '60';
  const custCode = customerCode || process.env.ACX_CUSTOMER_CODE || 'A0459';

  try {
    const token = await getAcxToken();

    const url = 'http://admin.acxintl.in/api/tracking_api/get_tracking_data';
    console.log(`[ACX Provider] Querying ${url} for AWB: ${cleanAwb} (Customer: ${custCode})`);

    const response = await axios.get(url, {
      params: {
        api_company_id: companyId,
        customer_code: custCode,
        tracking_no: cleanAwb,
      },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      timeout: 8000,
    });

    const parsed = parseAcxTrackingPayload(response.data, cleanAwb);
    if (parsed) return parsed;

    console.warn(`[ACX Provider] No valid tracking record for AWB: ${cleanAwb}`);
    return null;
  } catch (error) {
    console.error(`[ACX Provider] Tracking API error for ${cleanAwb}:`, error.message);
    return null;
  }
}
