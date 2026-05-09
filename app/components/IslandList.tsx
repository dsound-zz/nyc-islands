'use client'

import Link from 'next/link';
import { useOptimistic } from 'react';
import { toggleVisited } from '@/app/actions';

export type Island = {
  id: number;
  pageid: number;
  name: string;
  visited: boolean;
  isAccessible: boolean;
};

export default function IslandList({ islands }: { islands: Island[] }) {
  const [optimisticIslands, updateOptimistic] = useOptimistic(
    islands,
    (state, pageid: number) =>
      state.map((island) =>
        island.pageid === pageid
          ? { ...island, visited: !island.visited }
          : island
      )
  );

  const accessible = optimisticIslands.filter((i) => i.isAccessible);
  const visited = accessible.filter((i) => i.visited).length;

  return (
    <div>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        {visited} of {accessible.length} accessible islands visited
      </p>
      <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-900">
        {optimisticIslands.map((island) => (
          <li key={island.pageid} className="first:rounded-t-xl last:rounded-b-xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4">

              {/* Left icon: checkbox for accessible, red X for restricted */}
              {island.isAccessible ? (
                <form
                  action={async () => {
                    updateOptimistic(island.pageid);
                    await toggleVisited(island.pageid);
                  }}
                >
                  <button
                    type="submit"
                    aria-label={`Mark ${island.name} as ${island.visited ? 'not visited' : 'visited'}`}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                      island.visited
                        ? 'border-blue-600 bg-blue-600 dark:border-blue-500 dark:bg-blue-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {island.visited && (
                      <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                </form>
              ) : (
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded border-2 border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950"
                  aria-hidden="true"
                >
                  <svg className="h-3.5 w-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
              )}

              {/* Name — always a link */}
              <Link
                href={`/island/${island.pageid}`}
                className={`flex-1 text-base font-medium transition-colors ${
                  !island.isAccessible
                    ? 'text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400'
                    : island.visited
                    ? 'text-gray-400 line-through dark:text-gray-500'
                    : 'text-gray-900 hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400'
                }`}
              >
                {island.name}
              </Link>

              {/* Right-side indicator */}
              {island.isAccessible ? (
                <svg className="h-4 w-4 shrink-0 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              ) : (
                <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-950 dark:text-red-400">
                  Restricted
                </span>
              )}

            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
