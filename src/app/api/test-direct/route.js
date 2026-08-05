import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const awb = searchParams.get('awb') || '91181440';

    const username = process.env.COURIERKING_USERNAME || 'AMDAKASH';
    const password = process.env.COURIERKING_PASSWORD || 'AMDAKASH@123';
    const apiKey = process.env.COURIERKING_API_KEY || 'b94cbdbd81';
    
    const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
    const headers = {
      'Authorization': authHeader,
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
    };

    const results = {};

    // 1. Try acxintl.in with customer_code=AMDAKASH
    try {
      const url = `https://admin.acxintl.in/api/tracking_api/get_tracking_data?api_company_id=5&customer_code=AMDAKASH&tracking_no=${awb}`;
      const res = await axios.get(url, { headers, timeout: 5000 });
      results.acx_AMDAKASH = res.data;
    } catch (e) {
      results.acx_AMDAKASH = { error: e.message, response: e.response?.data };
    }

    // 2. Try acxintl.in with customer_code=T001
    try {
      const url = `https://admin.acxintl.in/api/tracking_api/get_tracking_data?api_company_id=5&customer_code=T001&tracking_no=${awb}`;
      const res = await axios.get(url, { headers, timeout: 5000 });
      results.acx_T001 = res.data;
    } catch (e) {
      results.acx_T001 = { error: e.message, response: e.response?.data };
    }

    // 3. Try standard CourierKing tracking endpoint
    try {
      const url = `https://api.courierking.in/v1/tracking/${awb}`;
      const res = await axios.get(url, { headers, timeout: 5000 });
      results.courierking_in = res.data;
    } catch (e) {
      results.courierking_in = { error: e.message, response: e.response?.data };
    }

    // 4. Try couriersking.com
    try {
      const url = `https://api.couriersking.com/v1/tracking/${awb}`;
      const res = await axios.get(url, { headers, timeout: 5000 });
      results.couriersking_com = res.data;
    } catch (e) {
      results.couriersking_com = { error: e.message, response: e.response?.data };
    }

    // 5. Try acxintl.in without headers (T001)
    try {
      const url = `https://admin.acxintl.in/api/tracking_api/get_tracking_data?api_company_id=5&customer_code=T001&tracking_no=${awb}`;
      const res = await axios.get(url, { timeout: 5000 });
      results.acx_T001_no_headers = res.data;
    } catch (e) {
      results.acx_T001_no_headers = { error: e.message, response: e.response?.data };
    }

    // 6. Try acxintl.in without headers (AMDAKASH)
    try {
      const url = `https://admin.acxintl.in/api/tracking_api/get_tracking_data?api_company_id=5&customer_code=AMDAKASH&tracking_no=${awb}`;
      const res = await axios.get(url, { timeout: 5000 });
      results.acx_AMDAKASH_no_headers = res.data;
    } catch (e) {
      results.acx_AMDAKASH_no_headers = { error: e.message, response: e.response?.data };
    }

    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
