import { createContext, useContext, useEffect, useState } from 'react';
import type { profiles } from '../demos/prospecting/fixtures.mjs';

export type MediaItem = { src: string; alt: string; caption: string; width?: number; height?: number; description?: string[] };
export type CaseMedia = {
  teaser?: MediaItem;
  screenshots: MediaItem[];
  additionalScreenshots?: MediaItem[];
  diagram?: MediaItem;
  video?: { src: string; poster: string; subtitles: string; duration: number; captionsBurnedIn?: boolean };
};
type MediaManifest = Record<string, CaseMedia>;

export type ProspectReport = {
  generatedAt: string;
  status: string;
  model: string | null;
  durationMs: number;
  cloudModel: string | null;
  stats: {
    total: number;
    prefiltered: number;
    eligible: number;
    prioritized: number;
    aiReviewed: number;
    aiValid: number;
    drafts: number;
    aiErrors: number;
    localCalls: number;
    cloudCalls: number;
  };
  results: {
    profile: typeof profiles[number];
    aiStatus: string;
    ai: { relevant: boolean; reason: string } | null;
    opener: string | null;
  }[];
};

export type PrerenderData = { media?: MediaManifest; prospectReport?: ProspectReport };

export const PrerenderDataContext = createContext<PrerenderData>({});

// Die erste Browser-Ausgabe muss dieselben Daten verwenden wie das vorgerenderte HTML.
export function readPrerenderData(): PrerenderData {
  const json = document.getElementById('portfolio-initial-data')?.textContent;
  return json ? JSON.parse(json) : {};
}

export function useMedia() {
  const initialMedia = useContext(PrerenderDataContext).media;
  const [media, setMedia] = useState<MediaManifest>(initialMedia ?? {});

  useEffect(() => {
    if (initialMedia) return;
    const controller = new AbortController();
    fetch('/data/media.json', { signal: controller.signal })
      .then(response => response.ok ? response.json() : {})
      .then(setMedia)
      .catch(() => {});
    return () => controller.abort();
  }, [initialMedia]);

  return media;
}
