import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAdminAuthorized, readPrayers, type Prayer, writePrayers } from '@/lib/prayers';

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const prayers = await readPrayers();
  return NextResponse.json({ prayers });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = (await request.json()) as Partial<Prayer>;

  if (!payload.title || !payload.body) {
    return NextResponse.json({ error: 'Title and body are required.' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const newPrayer: Prayer = {
    id: randomUUID(),
    title: payload.title,
    body: payload.body,
    scripture: payload.scripture,
    published: false,
    createdAt: now,
    updatedAt: now,
  };

  const prayers = await readPrayers();
  prayers.unshift(newPrayer);
  await writePrayers(prayers);

  return NextResponse.json({ prayer: newPrayer }, { status: 201 });
}
