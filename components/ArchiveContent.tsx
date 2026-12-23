"use client";
import { useState, useMemo, useEffect, useCallback } from "react";
import { ArchiveItem, ArchiveResponse } from "../lib/api";
import ArchiveControls from "./ArchiveControls";
import ArchiveMonthGroup from "./ArchiveMonthGroup";
import ArchiveListView from "./ArchiveListView";
import AnimeModal from "./AnimeModal";
import useArchivePolling from "../hooks/useArchivePolling";
import { FaSearch } from "react-icons/fa";

const PENDING_KEY = "pending";

// Returns a YYYY-MM key from an item's end_date, or null when the date is
// missing/invalid (item not yet enriched).
function getMonthKey(item: ArchiveItem): string | null {
  if (!item.end_date) return null;
  const date = new Date(item.end_date);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default function ArchiveContent({ initialData }: { initialData: ArchiveResponse }) {
  const data = useArchivePolling(initialData);
  const archive = useMemo(() => data.archive ?? [], [data.archive]);
  const isPartial = data.success === true && data.complete === false;
  const remaining = data.remaining ?? 0;

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedStudio, setSelectedStudio] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedAnime, setSelectedAnime] = useState<ArchiveItem | null>(null);

  const onAnimeClick = useCallback(
    (anime: ArchiveItem) => {
      setSelectedAnime(anime);
    },
    []
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 180);

    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  // Extract unique genres and studios
  const allGenres = useMemo(() => {
    const genresSet = new Set<string>();
    archive.forEach((item) => {
      if (item.genres) {
        item.genres.split(",").forEach((g) => genresSet.add(g.trim()));
      }
    });
    return Array.from(genresSet).sort();
  }, [archive]);

  const allStudios = useMemo(() => {
    const studiosSet = new Set<string>();
    archive.forEach((item) => {
      if (item.studios) {
        item.studios.split(",").forEach((s) => studiosSet.add(s.trim()));
      }
    });
    return Array.from(studiosSet).sort();
  }, [archive]);

  // Filter archive based on search and filters
  const filteredArchive = useMemo(() => {
    return archive.filter((item) => {
      // Search filter
      if (debouncedSearchTerm) {
        const term = debouncedSearchTerm.toLowerCase();
        const titleMatch = item.title.toLowerCase().includes(term);
        const titleEnMatch = item.title_english?.toLowerCase().includes(term);
        if (!titleMatch && !titleEnMatch) return false;
      }

      // Genre filter
      if (selectedGenre) {
        const genres = item.genres?.split(",").map((g) => g.trim()) ?? [];
        if (!genres.includes(selectedGenre)) return false;
      }

      // Studio filter
      if (selectedStudio) {
        const studios = item.studios?.split(",").map((s) => s.trim()) ?? [];
        if (!studios.includes(selectedStudio)) return false;
      }

      return true;
    });
  }, [archive, debouncedSearchTerm, selectedGenre, selectedStudio]);

  // Group by month and sort
  const groupedByMonth = useMemo(() => {
    const groups: { [key: string]: ArchiveItem[] } = {};

    filteredArchive.forEach((item) => {
      const monthKey = getMonthKey(item) ?? PENDING_KEY;
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(item);
    });

    // Sort each month by end_date descending. Not-yet-enriched items (no
    // usable date) fall back to alphabetical order.
    Object.keys(groups).forEach((monthKey) => {
      if (monthKey === PENDING_KEY) {
        groups[monthKey].sort((a, b) => a.title.localeCompare(b.title));
      } else {
        groups[monthKey].sort(
          (a, b) => new Date(b.end_date!).getTime() - new Date(a.end_date!).getTime()
        );
      }
    });

    // Dated months newest-first; the "pending" bucket floats to the top so
    // freshly scraped (partial) items stay visible while they enrich.
    const datedKeys = Object.keys(groups)
      .filter((key) => key !== PENDING_KEY)
      .sort()
      .reverse();
    const orderedKeys = [
      ...(groups[PENDING_KEY] ? [PENDING_KEY] : []),
      ...datedKeys,
    ];

    return orderedKeys.map((monthKey) => ({
      monthKey,
      items: groups[monthKey],
    }));
  }, [filteredArchive]);

  return (
    <div className="w-full">
      {isPartial && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex items-center gap-3 rounded-xl border border-orange-300/25 bg-orange-400/10 px-4 py-3 text-sm text-orange-100"
        >
          <div
            className="w-4 h-4 border-2 border-orange-300 border-t-transparent rounded-full animate-spin shrink-0"
            aria-hidden="true"
          />
          <span>
            Updating anime details&hellip;
            {remaining > 0 && (
              <span className="text-orange-200/80">
                {" "}
                Fetching details for {remaining} more show{remaining === 1 ? "" : "s"}.
              </span>
            )}
          </span>
        </div>
      )}

      <ArchiveControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        genres={allGenres}
        selectedStudio={selectedStudio}
        onStudioChange={setSelectedStudio}
        studios={allStudios}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={filteredArchive.length}
      />

      {filteredArchive.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-[color:var(--surface-0)] border border-[color:var(--surface-border)] flex items-center justify-center mb-4">
            <FaSearch size={24} className="text-[color:var(--text-muted)]" />
          </div>
          <p className="text-gray-300 text-lg font-medium">No results found</p>
          <p className="text-[color:var(--text-muted)] text-sm mt-2 max-w-md">
            Try adjusting your search or filters to find what you&apos;re looking for.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="space-y-12">
          {groupedByMonth.map(({ monthKey, items }) => (
            <ArchiveMonthGroup
              key={monthKey}
              monthKey={monthKey}
              items={items}
              onAnimeClick={onAnimeClick}
            />
          ))}
        </div>
      ) : (
        <ArchiveListView
          items={filteredArchive}
          groupedByMonth={groupedByMonth}
          onAnimeClick={onAnimeClick}
        />
      )}

      {selectedAnime && (
        <AnimeModal
          initial={selectedAnime}
          onClose={() => setSelectedAnime(null)}
        />
      )}
    </div>
  );
}
