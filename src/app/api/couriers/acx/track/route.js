import { NextResponse } from 'next/server';
import { trackShipment, getAcxToken } from '@/lib/providers/acxProvider';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const trackingNo = searchParams.get('tracking_no') || searchParams.get('awb');
    const customerCode = searchParams.get('customer_code') || undefined;

    if (!trackingNo) {
      return NextResponse.json({ error: 'tracking_no query parameter is required' }, { status: 400 });
    }

    const result = await trackShipment(trackingNo, customerCode);
    if (!result) {
      return NextResponse.json({ error: 'Tracking number not found in ACX / TrackMate+' }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('[ACX Track Route GET] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch ACX tracking data' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    if (body?.action === 'get_token') {
      const token = await getAcxToken(true);
      if (!token) {
        return NextResponse.json({ success: false, error: 'Failed to authenticate with ACX' }, { status: 401 });
      }
      return NextResponse.json({ success: true, token });
    }

    const trackingNumber = body?.trackingNumber || body?.tracking_no;
    const customerCode = body?.customerCode || body?.customer_code;

    if (!trackingNumber) {
      return NextResponse.json({ error: 'trackingNumber is required' }, { status: 400 });
    }

    const result = await trackShipment(trackingNumber, customerCode);
    if (!result) {
      return NextResponse.json({ error: 'Tracking number not found in ACX / TrackMate+' }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('[ACX Track Route POST] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch ACX tracking data' }, { status: 500 });
  }
}
