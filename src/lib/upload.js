import { put } from '@vercel/blob';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import fs from 'fs';

/**
 * Validates and uploads an image.
 * Uses Vercel Blob in production (if BLOB_READ_WRITE_TOKEN is set)
 * and falls back to local public/uploads in development.
 */
export async function saveImage(file) {
  if (!file || typeof file === 'string' || file.size === 0) return null;

  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
  const ext = file.name.split('.').pop().toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    throw new Error('Only jpg, jpeg, png, and webp images are allowed.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size must be under 5MB.');
  }

  const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

  // 1. If Vercel Blob token is configured (e.g. deployed to Vercel with Blob storage connected)
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { url } = await put(`uploads/${filename}`, file, {
        access: 'public',
      });
      return url; // Returns a permanent https URL hosted by Vercel
    } catch (err) {
      console.error('Failed to upload to Vercel Blob, falling back to local/temp path:', err);
    }
  }

  // 2. Fallback to Local Public Directory (Ideal for local development)
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    if (!fs.existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);
    return `/uploads/${filename}`;
  } catch (err) {
    // If it's a read-only filesystem (like Vercel) and no Blob Token was found
    if (err.code === 'EROFS') {
      throw new Error(
        'Vercel filesystem is read-only. Please connect Vercel Blob storage in your Vercel project dashboard to enable uploads.'
      );
    }
    throw err;
  }
}

/**
 * Validates and uploads media (images or videos up to 50MB).
 * Uses Vercel Blob in production and local public/uploads in development.
 */
export async function saveMedia(file) {
  if (!file || typeof file === 'string' || file.size === 0) return null;

  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'webm', 'ogg', 'mov'];
  const ext = file.name.split('.').pop().toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    throw new Error('Only images (jpg, jpeg, png, webp) and videos (mp4, webm, ogg, mov) are allowed.');
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error('File size must be under 50MB.');
  }

  const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

  // 1. If Vercel Blob token is configured
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { url } = await put(`uploads/${filename}`, file, {
        access: 'public',
      });
      return url;
    } catch (err) {
      console.error('Failed to upload media to Vercel Blob, falling back to local:', err);
    }
  }

  // 2. Fallback to Local Public Directory
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    if (!fs.existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);
    return `/uploads/${filename}`;
  } catch (err) {
    if (err.code === 'EROFS') {
      throw new Error(
        'Vercel filesystem is read-only. Please connect Vercel Blob storage in your Vercel project dashboard to enable uploads.'
      );
    }
    throw err;
  }
}

