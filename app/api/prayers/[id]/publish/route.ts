import { NextResponse } from 'next/server';
import { isAdminAuthorized, readPrayers, writePrayers } from '@/lib/prayers';

interface Context {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: Context) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const prayers = await readPrayers();
  const idx = prayers.findIndex((p) => p.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: 'Prayer not found.' }, { status: 404 });
  }

  prayers[idx] = {
    ...prayers[idx],
    published: true,
    publishedDate: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString(),
  };

  await writePrayers(prayers);

  return NextResponse.json({ prayer: prayers[idx] });
}
