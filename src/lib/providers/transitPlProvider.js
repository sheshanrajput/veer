import axios from 'axios';

function extractMultipleFwdNumbers(html) {
  let forwardingNumber = '';
  let forwardingUrl = '';
  
  // Find the block of HTML between Fwd No: and Consignee:
  const fwdBlockMatch = html.match(/Fwd\s*No\s*:([\s\S]*?)Consignee\s*:/i);
  const fwdBlock = fwdBlockMatch ? fwdBlockMatch[1] : '';
  
  const links = [];
  const linkRegex = /<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = linkRegex.exec(fwdBlock)) !== null) {
    const url = match[1].trim();
    const num = match[2].replace(/<[^>]*>/g, '').trim();
    if (num) {
      links.push({ num, url });
    }
  }
  
  if (links.length === 0) {
    const textRegex = /<h5><b>([\s\S]*?)<\/b>/gi;
    let textMatch;
    const texts = [];
    while ((textMatch = textRegex.exec(fwdBlock)) !== null) {
      const num = textMatch[1].replace(/<[^>]*>/g, '').trim();
      if (num) {
        texts.push(num);
      }
    }
    forwardingNumber = texts.join('|');
  } else {
    forwardingNumber = links.map(l => l.num).join('|');
    forwardingUrl = links.map(l => l.url).join('|');
  }
  
  return { forwardingNumber, forwardingUrl };
}

async function scrapeFullTransitPlShipment(trackingNumber) {
  try {
    console.log(`[TransitPL Provider] API failed or shipment not found. Scraping TransitPL public website fallback for AWB: ${trackingNumber}`);
    const response = await axios({
      method: 'POST',
      url: 'https://transitpl.com/track',
      data: `tracknm=${trackingNumber.trim()}`,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 10000
    });

    const html = response.data;
    if (html.includes('AWB No does not exists')) {
      console.warn(`[TransitPL Provider] Public website also says AWB No does not exist: ${trackingNumber}`);
      return null;
    }

    // 1. Extract Forwarding numbers and urls
    const { forwardingNumber, forwardingUrl } = extractMultipleFwdNumbers(html);

    // 2. Extract Consignee
    let consignee = '';
    const consigneeMatch = html.match(/Consignee\s*:[\s\S]*?<h5><b>([\s\S]*?)<\/b>/i);
    if (consigneeMatch) {
      consignee = consigneeMatch[1].replace(/<[^>]*>/g, '').trim();
    } else {
      const altConsigneeMatch = html.match(/Consignee\s*:[\s\S]*?>\s*([\s\S]*?)\s*<\//i);
      if (altConsigneeMatch) {
        consignee = altConsigneeMatch[1].replace(/<[^>]*>/g, '').trim();
      }
    }

    // 3. Extract Destination
    let destination = '';
    const destMatch = html.match(/Destination\s*:[\s\S]*?>\s*([\s\S]*?)\s*<\//i);
    if (destMatch) {
      destination = destMatch[1].replace(/<[^>]*>/g, '').trim();
    }

    // 4. Extract Status
    let status = 'in_transit';
    const statusMatch = html.match(/Status\s*:[\s\S]*?>\s*([\s\S]*?)\s*<\//i);
    if (statusMatch) {
      const parsedStatus = statusMatch[1].replace(/<[^>]*>/g, '').trim().toLowerCase();
      if (parsedStatus.includes('delivered')) status = 'delivered';
      else if (parsedStatus.includes('hold')) status = 'hold';
      else if (parsedStatus.includes('returned') || parsedStatus.includes('sender')) status = 'returned';
      else if (parsedStatus.includes('fail')) status = 'failure';
    }

    // 5. Extract Events History
    const events = [];
    const cardSplit = html.split('<div class="card">');
    
    for (let i = 1; i < cardSplit.length; i++) {
      const cardHtml = cardSplit[i];
      
      let date = '';
      const dateMatch = cardHtml.match(/<b>\s*([A-Za-z]+,\s*\d{1,2}\s+[A-Za-z]+\s+\d{4})\s*<\/b>/i);
      if (dateMatch) {
        date = dateMatch[1].trim();
      }
      
      if (!date) continue;

      const eventSplit = cardHtml.split(/<div class="panel-body row[^"]*">/i);
      for (let j = 1; j < eventSplit.length; j++) {
        const eventHtml = eventSplit[j];
        
        let time = '';
        const timeMatch = eventHtml.match(/<b>\s*(\d{1,2}:\d{2}\s*(?:AM|PM))\s*<\/b>/i);
        if (timeMatch) {
          time = timeMatch[1].trim();
        }

        let statusText = '';
        const statusTextMatch = eventHtml.match(/<div class="col-md-9 text-left">[\s\S]*?<b>([\s\S]*?)<\/b>/i);
        if (statusTextMatch) {
          statusText = statusTextMatch[1].replace(/<[^>]*>/g, '').trim();
        }

        let locationText = '';
        const locationTextMatch = eventHtml.match(/<span style="font-size:10pt">([\s\S]*?)<\/span>/i);
        if (locationTextMatch) {
          locationText = locationTextMatch[1].replace(/<[^>]*>/g, '').trim();
        }

        if (statusText || time) {
          events.push({
            status: statusText,
            location: locationText || 'Transit Hub',
            details: statusText,
            timestamp: `${date} ${time}`.trim()
          });
        }
      }
    }

    return {
      success: true,
      courier: "TransitPL",
      trackingNumber,
      forwardingNumber,
      forwardingUrl,
      consignee,
      destination,
      weight: '',
      status,
      location: events[0]?.location || destination || 'In Transit',
      events: events.map(ev => ({
        status: ev.status || 'Update',
        location: ev.location || 'Transit Hub',
        details: ev.status || '',
        timestamp: ev.timestamp || ''
      })),
      estimatedDelivery: 'TBD'
    };
  } catch (error) {
    console.error(`[TransitPL Provider] Public scraping fallback failed:`, error.message);
    return null;
  }
}

/**
 * Fetch and track TransitPL shipment status.
 * Target URL: https://transitpl.com/api/track
 * @param {string} trackingNumber 
 */
export async function trackShipment(trackingNumber) {
  const username = process.env.TRANSITPL_USERNAME || 'TPL633';
  const password = process.env.TRANSITPL_PASSWORD || 'Digital#@sky';
  const apiKey = process.env.TRANSITPL_API_KEY || 'db09528bb1';

  // Basic Auth header (Base64 of username:password)
  const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
  
  const payload = {
    api_key: apiKey,
    awb_no: trackingNumber.trim()
  };

  let response;

  try {
    console.log(`[TransitPL Provider] Querying GET https://transitpl.com/api/track for AWB: ${trackingNumber}`);
    response = await axios({
      url: 'https://transitpl.com/api/track',
      method: 'GET',
      data: payload,
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      timeout: 3000
    });
  } catch (error) {
    console.warn(`[TransitPL Provider] GET request failed (${error.message}). Trying POST request fallback...`);
    try {
      response = await axios({
        url: 'https://transitpl.com/api/track',
        method: 'POST',
        data: payload,
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        timeout: 3000
      });
    } catch (postError) {
      console.error(`[TransitPL Provider] POST request also failed:`, postError.message);
      const scraped = await scrapeFullTransitPlShipment(trackingNumber);
      if (scraped) {
        return scraped;
      }
      return {
        success: false,
        error: postError.message || 'TransitPL API unreachable'
      };
    }
  }

  const data = response?.data;
  if (data && data.status === 'success' && data.data) {
    const trackingData = data.data;
    console.log(`[TransitPL Provider] Live Data Keys:`, Object.keys(trackingData));
    const rawEvents = trackingData.tracking_details || [];
    
    let forwardingNumber = trackingData.fwd_awb_no || '';
    let forwardingUrl = '';
    if (!forwardingNumber) {
      console.log(`[TransitPL Provider] fwd_awb_no is empty in API. Running web scraping fallback...`);
      const response = await axios({
        method: 'POST',
        url: 'https://transitpl.com/track',
        data: `tracknm=${trackingNumber.trim()}`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        timeout: 6000
      }).catch(() => null);

      if (response && response.data) {
        const scrapedFwd = extractMultipleFwdNumbers(response.data);
        forwardingNumber = scrapedFwd.forwardingNumber;
        forwardingUrl = scrapedFwd.forwardingUrl;
      }
    }

    return {
      success: true,
      courier: "TransitPL",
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

  const scraped = await scrapeFullTransitPlShipment(trackingNumber);
  if (scraped) {
    return scraped;
  }

  return {
    success: false,
    error: data?.message || "TransitPL tracking returned unsuccessful status"
  };
}
