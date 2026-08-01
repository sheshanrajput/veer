import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const srcPath = path.join(process.cwd(), 'public', 'favicon.png');
    const destPath = path.join(process.cwd(), 'src', 'app', 'icon.png');

    if (!fs.existsSync(srcPath)) {
      return NextResponse.json({ success: false, error: 'Favicon file not found at public/favicon.png' });
    }

    // Copy public/favicon.png to src/app/icon.png
    fs.copyFileSync(srcPath, destPath);

    return NextResponse.json({ 
      success: true, 
      message: 'Successfully set public/favicon.png as the site favicon (copied to src/app/icon.png)!' 
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message });
  }
}
