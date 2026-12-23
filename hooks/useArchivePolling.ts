"use client";
import useSWR from "swr";
import { ArchiveResponse } from "../lib/api";

const POLL_INTERVAL_MS = 10_000;

async function fetcher(url: string): Promise<ArchiveResponse> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`archive fetch failed (HTTP ${res.status})`);
  return res.json();
}

/**
 * Polls /api/archive while the payload is a healthy-but-incomplete
 * progressive-enrichment response (success === true && complete === false).
 * Stops polling once complete === true or on a hard failure. The
 * server-rendered payload seeds the initial state so content shows instantly.
 */
export default function useArchivePolling(initial: ArchiveResponse): ArchiveResponse {
  const { data } = useSWR<ArchiveResponse>("/api/archive", fetcher, {
    fallbackData: initial,
    revalidateOnFocus: false,
    keepPreviousData: true,
    dedupingInterval: 5_000,
    shouldRetryOnError: false,
    refreshInterval: (latest) =>
      latest && latest.success === true && latest.complete === false
        ? POLL_INTERVAL_MS
        : 0,
  });

  return data ?? initial;
}
