import { NextResponse } from 'next/server';
import { getTodayPrayer, readPrayers } from '@/lib/prayers';

export async function GET() {
  const prayers = await readPrayers();
  const prayer = getTodayPrayer(prayers);

  if (!prayer) {
    return NextResponse.json(
      { error: 'No published prayer found for today yet.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ prayer });
}
