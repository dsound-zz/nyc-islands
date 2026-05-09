'use server'

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function toggleVisited(pageid: number): Promise<void> {
  await prisma.$executeRaw`UPDATE islands SET visited = NOT visited WHERE pageid = ${pageid}`;
  revalidatePath('/');
}
