import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: Fetch list of targeted countries
export async function GET(req) {
  try {
    const countries = await prisma.targetCountry.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json({ success: true, countries });
  } catch (error) {
    console.error('GET countries error:', error);
    return NextResponse.json({ error: 'Failed to fetch countries' }, { status: 500 });
  }
}

// POST: Add a new target country (Admin only)
export async function POST(req) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, code, zone } = body;

    if (!name || !code) {
      return NextResponse.json({ error: 'Name and Code are required' }, { status: 400 });
    }

    const formattedCode = code.toUpperCase().trim();

    // Check code collision
    const existing = await prisma.targetCountry.findUnique({
      where: { code: formattedCode }
    });
    if (existing) {
      return NextResponse.json({ error: 'Country code already exists' }, { status: 400 });
    }

    const newCountry = await prisma.targetCountry.create({
      data: {
        name: name.trim(),
        code: formattedCode,
        zone: zone ? zone.trim() : null
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Country added successfully',
      country: newCountry
    }, { status: 201 });
  } catch (error) {
    console.error('POST country error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
