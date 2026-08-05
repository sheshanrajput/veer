import axios from 'axios';

async function scrapeForwardingNumber(awb) {
  try {
    const response = await axios({
      method: 'POST',
      url: 'https://courierking.net/track',
      data: `tracknm=${awb.trim()}`,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 6000
    });
    
    const html = response.data;
    
    // Attempt 1: Extract href and text inside the link after Fwd No:
    const matchLink = html.match(/Fwd\s*No:[\s\S]*?<a\s+href="([^"]+)"[^>]*>(\d{5,15})<\/a>/i);
    if (matchLink && matchLink[2]) {
      return {
        number: matchLink[2].trim(),
        url: matchLink[1].trim()
      };
    }
    
    // Attempt 2: Extract just number
    const matchText = html.match(/Fwd\s*No:[\s\S]*?(\d{5,15})/i);
    if (matchText && matchText[1]) {
      return {
        number: matchText[1].trim(),
        url: ''
      };
    }
  } catch (error) {
    console.error(`[CourierKing Provider] Web scraping fallback failed:`, error.message);
  }
  return null;
}

/**
 * Fetch and track CourierKing shipment status.
 * Target URL: https://courierking.net/api/track
 * Uses Basic Auth + Request Body payload
 * @param {string} trackingNumber 
 */
export async function trackShipment(trackingNumber) {
  const username = process.env.COURIERKING_USERNAME || 'AMDAKASH';
  const password = process.env.COURIERKING_PASSWORD || 'AMDAKASH@123';
  const apiKey = process.env.COURIERKING_API_KEY || 'b94cbdbd81';

  // Basic Auth header (Base64 of username:password)
  const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
  
  const payload = {
    api_key: apiKey,
    awb_no: trackingNumber.trim()
  };

  // If mock mode is active, return simulated data
  if (process.env.COURIERKING_USE_MOCK === 'true') {
    console.log(`[CourierKing Provider] [MOCK] Tracking AWB: ${trackingNumber}`);
    const currentDate = new Date().toISOString().split('T')[0];
    return {
      success: true,
      courier: "CourierKing",
      trackingNumber: trackingNumber,
      status: "delivered",
      location: "Mumbai Airport Cargo Hub, India",
      estimatedDelivery: "TBD",
      events: [
        {
          status: "Delivered Successfully",
          location: "Ahmedabad, India",
          details: "Shipment delivered to consignee.",
          timestamp: `${currentDate} 04:30 PM`
        },
        {
          status: "In Transit",
          location: "Mumbai Airport Cargo Hub, India",
          details: "Arrived at sorting facility and queued for flight loading.",
          timestamp: `${currentDate} 09:30 AM`
        },
        {
          status: "In Transit",
          location: "Ahmedabad Main Cargo Hub, India",
          details: "Shipment sorted and dispatched via truck to Mumbai airport hub.",
          timestamp: `${currentDate} 01:15 AM`
        },
        {
          status: "Booked",
          location: "Ahmedabad Main Office, India",
          details: "Shipment documentation verified and AWB generated.",
          timestamp: `${currentDate} 10:00 AM`
        }
      ]
    };
  }

  let response;

  // Try GET request with JSON body (as some servers require GET with --data)
  try {
    console.log(`[CourierKing Provider] Querying GET https://courierking.net/api/track for AWB: ${trackingNumber}`);
    response = await axios({
      url: 'https://courierking.net/api/track',
      method: 'GET',
      data: payload,
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  } catch (error) {
    console.warn(`[CourierKing Provider] GET request failed (${error.message}). Trying POST request fallback...`);
    // Fallback: Try POST request with JSON body (standard REST protocol fallback)
    try {
      response = await axios({
        url: 'https://courierking.net/api/track',
        method: 'POST',
        data: payload,
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
    } catch (postError) {
      console.error(`[CourierKing Provider] POST request also failed:`, postError.message);
      if (postError.response) {
        console.error(`[CourierKing Provider] API Error Response Status:`, postError.response.status);
        console.error(`[CourierKing Provider] API Error Response Data:`, postError.response.data);
      }
      return {
        success: false,
        error: postError.message || 'CourierKing API unreachable'
      };
    }
  }

  const data = response?.data;
  if (data && data.status === 'success' && data.data) {
    const trackingData = data.data;
    console.log(`[CourierKing Provider] Live Data Keys:`, Object.keys(trackingData));
    for (const key of Object.keys(trackingData)) {
      if (typeof trackingData[key] !== 'object') {
        console.log(`  ${key}: "${trackingData[key]}"`);
      }
    }
    const rawEvents = trackingData.tracking_details || [];
    
    // Scraper fallback if forwarding number is empty in API response
    let forwardingNumber = trackingData.fwd_awb_no || '';
    let forwardingUrl = '';
    if (!forwardingNumber) {
      console.log(`[CourierKing Provider] fwd_awb_no is empty in API. Running web scraping fallback...`);
      const scraped = await scrapeForwardingNumber(trackingNumber);
      if (scraped) {
        forwardingNumber = scraped.number;
        forwardingUrl = scraped.url;
      }
    }

    return {
      success: true,
      courier: "CourierKing",
      trackingNumber: trackingData.tracking_code || trackingNumber,
      forwardingNumber: forwardingNumber,
      forwardingUrl: forwardingUrl,
      consignee: trackingData.co_full_name || '',
      destination: trackingData.destination || '',
      weight: trackingData.weight || '',
      status: trackingData.status || "pre_transit",
      location: rawEvents[0]?.location || trackingData.destination || "In Transit",
      events: rawEvents.map(ev => ({
        status: ev.message || 'Update',
        location: ev.location || 'Transit Hub',
        details: ev.message || '',
        timestamp: ev.timestamp || ''
      })),
      estimatedDelivery: trackingData.est_delivery_date || "TBD"
    };
  }

  return {
    success: false,
    error: data?.message || "CourierKing tracking returned unsuccessful status"
  };
}
