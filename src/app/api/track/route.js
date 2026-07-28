import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { trackingNumber } = await req.json();

    if (!trackingNumber) {
      return NextResponse.json({ error: 'Tracking number is required' }, { status: 400 });
    }

    // Call the external tracking API
    const response = await fetch('http://apiv2.m5clogs.com/api/Track/GetTrackings', {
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
      })
    });

    const data = await response.json();

    if (!data || data.length === 0) {
       return NextResponse.json({ error: 'No tracking data found' }, { status: 404 });
    }
    
    const result = data[0];
    
    // Check if the API returned an error message inside the successful HTTP response
    const messages = result.messages && result.messages[0];
    if (messages && messages.Response === "0") {
        return NextResponse.json({ error: messages.ErrorDescription || 'Invalid Awbno / Shipment Tracking Details' }, { status: 404 });
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error('Tracking API error:', error);
    return NextResponse.json({ error: 'Failed to fetch tracking data' }, { status: 500 });
  }
}
