import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface Prayer {
  id: string;
  title: string;
  body: string;
  scripture?: string;
  published: boolean;
  publishedDate?: string;
  createdAt: string;
  updatedAt: string;
}

const dataFile = path.join(process.cwd(), 'data', 'prayers.json');

async function ensureDataFile() {
  try {
    await fs.access(dataFile);
  } catch {
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, '[]', 'utf-8');
  }
}

export async function readPrayers(): Promise<Prayer[]> {
  await ensureDataFile();
  const raw = await fs.readFile(dataFile, 'utf-8');
  const prayers = JSON.parse(raw) as Prayer[];
  return prayers.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function writePrayers(prayers: Prayer[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(dataFile, JSON.stringify(prayers, null, 2), 'utf-8');
}

export function getTodayPrayer(prayers: Prayer[], date = new Date()): Prayer | null {
  const today = date.toISOString().slice(0, 10);

  const published = prayers.filter((p) => p.published && p.publishedDate && p.publishedDate <= today);

  if (!published.length) return null;

  published.sort((a, b) => (b.publishedDate ?? '').localeCompare(a.publishedDate ?? ''));
  return published[0] ?? null;
}

export function isAdminAuthorized(request: Request): boolean {
  const key = request.headers.get('x-admin-key');
  const envKey = process.env.CMS_ADMIN_KEY;

  if (!envKey) return false;
  return key === envKey;
}
