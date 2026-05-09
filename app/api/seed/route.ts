import { prisma } from '@/lib/db';
import { ISLANDS } from '@/lib/islands-data';
import { NextResponse } from 'next/server';

export async function GET() {
  for (const { pageid, name, isAccessible } of ISLANDS) {
    const existing = await prisma.island.findFirst({ where: { name } });
    if (existing) {
      await prisma.island.update({ where: { id: existing.id }, data: { pageid, isAccessible } });
    } else {
      await prisma.island.create({ data: { pageid, name, isAccessible } });
    }
  }

  return NextResponse.json({ ok: true, total: ISLANDS.length });
}
