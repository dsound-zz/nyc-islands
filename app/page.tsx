import { prisma } from '@/lib/db';
import IslandList, { type Island } from '@/app/components/IslandList';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const islands: Island[] = await prisma.island.findMany({
    orderBy: { name: 'asc' },
  });

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-1 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
        NYC Islands
      </h1>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        How many have you visited?
      </p>
      <IslandList islands={islands} />
    </main>
  );
}
