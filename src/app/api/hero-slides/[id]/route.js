import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { saveMedia } from '@/lib/upload';

export async function PUT(req, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const slideId = parseInt(id);

    if (isNaN(slideId)) {
      return NextResponse.json({ error: 'Invalid slide ID' }, { status: 400 });
    }

    const existingSlide = await prisma.heroSlide.findUnique({
      where: { id: slideId }
    });

    if (!existingSlide) {
      return NextResponse.json({ error: 'Hero slide not found' }, { status: 404 });
    }

    const formData = await req.formData();
    const title = formData.get('title');
    const location = formData.get('location');
    const statsValue = formData.get('statsValue');
    const statsLabel = formData.get('statsLabel');
    const feature = formData.get('feature');
    const mediaFile = formData.get('image');
    const mobileMediaFile = formData.get('mobileImage');

    const updateData = {};
    if (title !== null) updateData.title = title || null;
    if (location !== null) updateData.location = location || null;
    if (statsValue !== null) updateData.statsValue = statsValue || null;
    if (statsLabel !== null) updateData.statsLabel = statsLabel || null;
    if (feature !== null) updateData.feature = feature || null;

    // Process media file if provided
    if (mediaFile && typeof mediaFile !== 'string' && mediaFile.size > 0) {
      try {
        const savedUrl = await saveMedia(mediaFile);
        if (savedUrl) updateData.url = savedUrl;
      } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
      }
    } else if (typeof mediaFile === 'string' && mediaFile) {
      updateData.url = mediaFile;
    }

    // Process mobile media file if provided
    if (mobileMediaFile !== null) {
      if (typeof mobileMediaFile !== 'string' && mobileMediaFile.size > 0) {
        try {
          const savedUrl = await saveMedia(mobileMediaFile);
          if (savedUrl) updateData.mobileUrl = savedUrl;
        } catch (err) {
          return NextResponse.json({ error: `Mobile media error: ${err.message}` }, { status: 400 });
        }
      } else if (typeof mobileMediaFile === 'string') {
        updateData.mobileUrl = mobileMediaFile || null;
      }
    }

    const updatedSlide = await prisma.heroSlide.update({
      where: { id: slideId },
      data: updateData
    });

    return NextResponse.json({
      success: true,
      message: 'Hero slide updated successfully',
      slide: updatedSlide
    });

  } catch (error) {
    console.error('PUT hero slide error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const slideId = parseInt(id);

    if (isNaN(slideId)) {
      return NextResponse.json({ error: 'Invalid slide ID' }, { status: 400 });
    }

    const existingSlide = await prisma.heroSlide.findUnique({
      where: { id: slideId }
    });

    if (!existingSlide) {
      return NextResponse.json({ error: 'Hero slide not found' }, { status: 404 });
    }

    await prisma.heroSlide.delete({
      where: { id: slideId }
    });

    return NextResponse.json({
      success: true,
      message: 'Hero slide deleted successfully'
    });

  } catch (error) {
    console.error('DELETE hero slide error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
