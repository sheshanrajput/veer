import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// PUT: Update a country (Admin only)
export async function PUT(req, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const countryId = parseInt(id);

    if (isNaN(countryId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const body = await req.json();
    const { name, code, zone } = body;

    if (!name || !code) {
      return NextResponse.json({ error: 'Name and Code are required' }, { status: 400 });
    }

    const formattedCode = code.toUpperCase().trim();

    // Check code collision with other records
    const collision = await prisma.targetCountry.findFirst({
      where: {
        code: formattedCode,
        NOT: { id: countryId }
      }
    });

    if (collision) {
      return NextResponse.json({ error: 'Country code already exists for another country' }, { status: 400 });
    }

    const updated = await prisma.targetCountry.update({
      where: { id: countryId },
      data: {
        name: name.trim(),
        code: formattedCode,
        zone: zone ? zone.trim() : null
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Country updated successfully',
      country: updated
    });
  } catch (error) {
    console.error('PUT country error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE: Delete a country (Admin only)
export async function DELETE(req, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const countryId = parseInt(id);

    if (isNaN(countryId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    await prisma.targetCountry.delete({
      where: { id: countryId }
    });

    return NextResponse.json({
      success: true,
      message: 'Country deleted successfully'
    });
  } catch (error) {
    console.error('DELETE country error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
