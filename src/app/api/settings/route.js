import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: Fetch site settings (Public)
export async function GET() {
  try {
    if (!prisma.siteSetting) {
      return NextResponse.json({
        success: true,
        settings: {
          website_live: true,
          error: "Prisma client requires regeneration. Please run 'npx prisma generate' after stopping your server."
        }
      });
    }

    const liveSetting = await prisma.siteSetting.findUnique({
      where: { key: 'website_live' }
    });

    return NextResponse.json({
      success: true,
      settings: {
        website_live: liveSetting ? liveSetting.value === 'true' : true
      }
    });
  } catch (error) {
    console.error('GET settings error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

// POST: Update site settings (Admin only)
export async function POST(req) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!prisma.siteSetting) {
      return NextResponse.json({ 
        error: "Prisma client requires regeneration. Please stop 'npm run dev' and run 'npx prisma generate' in your terminal." 
      }, { status: 500 });
    }

    const body = await req.json();
    const { website_live } = body;

    if (website_live === undefined) {
      return NextResponse.json({ error: 'Missing website_live status' }, { status: 400 });
    }

    const updatedSetting = await prisma.siteSetting.upsert({
      where: { key: 'website_live' },
      update: { value: String(website_live) },
      create: { key: 'website_live', value: String(website_live) }
    });

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
      settings: {
        website_live: updatedSetting.value === 'true'
      }
    });
  } catch (error) {
    console.error('POST settings error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
