export type AnimeItem = {
  title: string;
  url: string;
  status?: { aired: number; total: number } | null;
  id?: number;
  title_english?: string | null;
  synopsis?: string | null;
  num_episodes?: number | null;
  score?: number | null;
  poster_url?: string | null;
  source?: string | null;
  studios?: string | null;
  genres?: string | null;
};

/**
 * Archive items are progressively enriched. Only the base fields
 * (title, url, studio) are guaranteed; every MAL-derived field may be
 * absent or null until enrichment completes.
 */
export type ArchiveItem = AnimeItem & {
  studio: string;
  start_date?: string | null;
  end_date?: string | null;
};

export type Day = {
  day: string;
  anime: AnimeItem[];
};

export type ScheduleResponse = {
  success: boolean;
  days: Day[];
};

export type ArchiveResponse = {
  success: boolean;
  archive?: ArchiveItem[];
  /** false while MAL enrichment is still filling in items. */
  complete?: boolean;
  /** count of archive entries still missing MAL-enriched fields. */
  remaining?: number;
};

function getApiBaseUrl() {
  const base = process.env.ANIMESCHEDULE_API_URL;
  if (!base) {
    console.error("ANIMESCHEDULE_API_URL is not set. Returning empty data.");
    return null;
  }
  return base.replace(/\/$/, "");
}

export async function fetchSchedule(): Promise<ScheduleResponse> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { success: false, days: [] };
  }

  const res = await fetch(`${apiBaseUrl}/details`, { next: { revalidate: 60 * 5 } });
  if (!res.ok) {
    throw new Error(`Failed to fetch schedule (HTTP ${res.status})`);
  }
  const data = await res.json();
  return data as ScheduleResponse;
}

export async function fetchArchive(opts?: { noStore?: boolean }): Promise<ArchiveResponse> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { success: false, archive: [], complete: true, remaining: 0 };
  }

  const res = await fetch(
    `${apiBaseUrl}/archive/details`,
    opts?.noStore ? { cache: "no-store" } : { next: { revalidate: 60 * 30 } }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch archive (HTTP ${res.status})`);
  }
  const data = await res.json();
  return data as ArchiveResponse;
}