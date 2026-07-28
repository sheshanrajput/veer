import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: Fetch list of contact messages (Admin only)
export async function GET(req) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || ''; // 'Unread', 'Read', etc.

    const skip = (page - 1) * limit;

    const where = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { message: { contains: search } },
        { country: { contains: search } },
        { service: { contains: search } }
      ];
    }

    const [messages, totalCount, unreadCount] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.contactMessage.count({ where }),
      prisma.contactMessage.count({ where: { status: 'Unread' } })
    ]);

    return NextResponse.json({
      success: true,
      messages,
      unreadCount,
      pagination: {
        page,
        limit,
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      }
    });
  } catch (error) {
    console.error('GET contact messages error:', error);
    return NextResponse.json({ error: 'Failed to fetch contact messages' }, { status: 500 });
  }
}

// POST: Submit a new contact message (Public with Captcha verification)
export async function POST(req) {
  try {
    const body = await req.json();
    const { name, phone, email, country, service, message, num1, num2, captchaAnswer } = body;

    // 1. Basic validation
    if (!name || !phone || !email || !country || !service || !message) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    // 2. Math Captcha verification
    if (num1 === undefined || num2 === undefined || captchaAnswer === undefined) {
      return NextResponse.json({ error: 'Captcha validation details are missing.' }, { status: 400 });
    }

    const expectedAnswer = parseInt(num1) + parseInt(num2);
    if (parseInt(captchaAnswer) !== expectedAnswer) {
      return NextResponse.json({ error: 'Incorrect Captcha answer. Please try again.' }, { status: 400 });
    }

    // 3. Create the contact message in the database
    const newMessage = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        country: country.trim(),
        service: service.trim(),
        message: message.trim(),
        status: 'Unread'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Your inquiry has been submitted successfully!',
      contact: newMessage
    }, { status: 201 });
  } catch (error) {
    console.error('POST contact message error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
