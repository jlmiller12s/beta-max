import { NextResponse } from 'next/server';
import { isAdminAuthorized, readPrayers, writePrayers } from '@/lib/prayers';

interface Context {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: Context) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const payload = (await request.json()) as {
    title?: string;
    body?: string;
    scripture?: string;
  };

  const prayers = await readPrayers();
  const idx = prayers.findIndex((p) => p.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: 'Prayer not found.' }, { status: 404 });
  }

  prayers[idx] = {
    ...prayers[idx],
    title: payload.title ?? prayers[idx].title,
    body: payload.body ?? prayers[idx].body,
    scripture: payload.scripture ?? prayers[idx].scripture,
    updatedAt: new Date().toISOString(),
  };

  await writePrayers(prayers);

  return NextResponse.json({ prayer: prayers[idx] });
}
