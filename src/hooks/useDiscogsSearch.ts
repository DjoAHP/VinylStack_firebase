import { useState, useCallback } from "react";

export interface DiscogsResult {
  id: number;
  title: string;
  year: number | null;
  thumb?: string;
  cover_url?: string;
}

const DISCOGS_TOKEN = import.meta.env.VITE_DISCOGS_TOKEN;

export function useDiscogsSearch() {
  const [results, setResults] = useState<DiscogsResult[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);

    try {
      const url = new URL("https://api.discogs.com/database/search");

      url.searchParams.append("q", query);
      url.searchParams.append("type", "release");
      url.searchParams.append("per_page", "10");

      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Discogs token=${DISCOGS_TOKEN}`,
          "User-Agent": "VinylStack/1.0",
        },
      });

      if (!res.ok) {
        throw new Error("Erreur API Discogs");
      }

      const data = await res.json();

      setResults(
        (data.results || []).map((r: any) => ({
          id: r.id,
          title: r.title,
          year: r.year ? Number(r.year) : null,
          thumb: r.thumb,
          cover_url: r.cover_image ?? r.thumb ?? null,  // ← fix ici
        }))
      );

    } catch (err) {
      console.error("Discogs error:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    results,
    loading,
    search,
    setResults,
  };
}