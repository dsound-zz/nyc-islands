import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';

// ── Types ────────────────────────────────────────────────────────────────────

type WikiPage = {
  extract?: string;
  thumbnail?: { source: string };
  coordinates?: { lat: number; lon: number }[];
};

type WikiResponse = {
  query: { pages: Record<string, WikiPage> };
};

type WikiData = {
  extract: string;
  imageUrl: string | null;
  coords: { lat: number; lon: number } | null;
};

type Weather = {
  temperature: number;
  windspeed: number;
  weathercode: number;
};

// ── Fetchers ─────────────────────────────────────────────────────────────────

async function fetchWikiData(pageid: number): Promise<WikiData> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|coordinates&pageids=${pageid}&format=json&exintro=1&explaintext=1&pithumbsize=800&redirects=1`,
      { next: { revalidate: 86400 } }
    );
    const data: WikiResponse = await res.json();
    const page = Object.values(data.query.pages)[0];
    return {
      extract: page?.extract ?? '',
      imageUrl: page?.thumbnail?.source ?? null,
      coords: page?.coordinates?.[0] ?? null,
    };
  } catch {
    return { extract: '', imageUrl: null, coords: null };
  }
}

async function fetchWeather(lat: number, lon: number): Promise<Weather | null> {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit&windspeed_unit=mph`,
      { next: { revalidate: 1800 } }
    );
    const data = await res.json();
    return data.current_weather ?? null;
  } catch {
    return null;
  }
}

// ── Weather helpers ───────────────────────────────────────────────────────────

function weatherDescription(code: number): string {
  if (code === 0)                  return 'Clear';
  if (code === 1)                  return 'Mainly clear';
  if (code === 2)                  return 'Partly cloudy';
  if (code === 3)                  return 'Overcast';
  if (code === 45 || code === 48)  return 'Foggy';
  if (code >= 51 && code <= 55)   return 'Drizzle';
  if (code >= 61 && code <= 65)   return 'Rain';
  if (code >= 71 && code <= 77)   return 'Snow';
  if (code >= 80 && code <= 82)   return 'Rain showers';
  if (code >= 85 && code <= 86)   return 'Snow showers';
  if (code >= 95)                  return 'Thunderstorm';
  return 'Unknown';
}

function weatherIcon(code: number): string {
  if (code === 0)                  return '☀️';
  if (code === 1)                  return '🌤️';
  if (code === 2)                  return '⛅';
  if (code === 3)                  return '☁️';
  if (code === 45 || code === 48)  return '🌫️';
  if (code >= 51 && code <= 55)   return '🌦️';
  if (code >= 61 && code <= 65)   return '🌧️';
  if (code >= 71 && code <= 77)   return '❄️';
  if (code >= 80 && code <= 82)   return '🌧️';
  if (code >= 85 && code <= 86)   return '🌨️';
  if (code >= 95)                  return '⛈️';
  return '🌡️';
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function IslandPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pageid = Number(id);

  const island = await prisma.island.findFirst({ where: { pageid } });
  if (!island) notFound();

  const { extract, imageUrl, coords } = await fetchWikiData(pageid);
  const weather = coords ? await fetchWeather(coords.lat, coords.lon) : null;

  const mapsQuery = encodeURIComponent(`${island.name}, New York, NY`);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}&travelmode=transit`;
  const mapViewUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to list
      </Link>

      {/* Restricted access banner */}
      {!island.isAccessible && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 dark:border-red-900 dark:bg-red-950">
          <span className="mt-0.5 text-lg leading-none" aria-hidden="true">⚠️</span>
          <div>
            <p className="font-semibold text-red-700 dark:text-red-400">Restricted Access</p>
            <p className="text-sm text-red-600 dark:text-red-500">This island is off-limits to the public.</p>
          </div>
        </div>
      )}

      {/* Hero image or placeholder */}
      {imageUrl ? (
        <div className="mb-6 overflow-hidden rounded-2xl">
          <Image
            src={imageUrl}
            alt={island.name}
            width={800}
            height={500}
            className="w-full object-cover"
            priority
          />
        </div>
      ) : (
        <div className="mb-6 flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
          <div className="text-center">
            <span className="text-5xl" aria-hidden="true">🏝️</span>
            <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">No photo available</p>
          </div>
        </div>
      )}

      {/* Weather card */}
      {weather && (
        <div className="mb-6 flex items-center gap-4 rounded-2xl border border-gray-200 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-900">
          <span className="text-4xl" aria-hidden="true">{weatherIcon(weather.weathercode)}</span>
          <div className="flex-1">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {Math.round(weather.temperature)}°F
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {weatherDescription(weather.weathercode)} · {Math.round(weather.windspeed)} mph winds
            </p>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          {island.name}
        </h1>
        {island.isAccessible && (
          <div className="mt-2 flex items-center gap-2">
            {island.visited ? (
              <>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Visited</span>
              </>
            ) : (
              <>
                <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-gray-300 dark:border-gray-600" />
                <span className="text-sm text-gray-400 dark:text-gray-500">Not yet visited</span>
              </>
            )}
          </div>
        )}
      </div>

      {extract ? (
        <p className="mb-8 max-w-prose leading-relaxed text-gray-700 dark:text-gray-300">
          {extract}
        </p>
      ) : (
        <p className="mb-8 text-sm text-gray-400 dark:text-gray-500">No description available.</p>
      )}

      {/* Map buttons — only for accessible islands */}
      {island.isAccessible && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 active:bg-blue-800"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            Get Transit Directions
          </a>
          <a
            href={mapViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 active:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            View on Map
          </a>
        </div>
      )}
    </main>
  );
}
