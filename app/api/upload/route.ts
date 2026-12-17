import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported image format. Use JPEG, PNG, WebP, or AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be 5 MB or smaller.' },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const folder = 'homeware-living';
      const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash('sha1').update(toSign).digest('hex');

      const uploadForm = new FormData();
      uploadForm.append('file', new Blob([buffer], { type: file.type }), file.name);
      uploadForm.append('api_key', apiKey);
      uploadForm.append('timestamp', timestamp);
      uploadForm.append('folder', folder);
      uploadForm.append('signature', signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: 'POST',
          body: uploadForm,
        }
      );

      if (!res.ok) {
        return NextResponse.json(
          { error: 'Cloudinary upload failed.' },
          { status: 502 }
        );
      }

      const data = await res.json();
      const rawUrl: string = data.secure_url;
      const optimizedUrl = rawUrl.includes('/upload/')
        ? rawUrl.replace('/upload/', '/upload/f_auto,q_auto/')
        : rawUrl;

      return NextResponse.json({
        url: optimizedUrl,
        provider: 'cloudinary',
      });
    }

    // Preview fallback when Cloudinary env vars are not set yet
    const base64 = buffer.toString('base64');
    return NextResponse.json({
      url: `data:${file.type};base64,${base64}`,
      provider: 'local-preview',
    });
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 400 });
  }
}
