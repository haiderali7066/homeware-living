import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { subscribeNewsletter } from '@/lib/data-store';

const NewsletterSchema = z.object({
  email: z.string().trim().email().max(150),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = NewsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }
    await subscribeNewsletter(parsed.data.email);
    return NextResponse.json({ subscribed: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
