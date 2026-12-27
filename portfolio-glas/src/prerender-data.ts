import { createContext } from 'react';
import media from '../../inhalte/public/data/media.json' with { type: 'json' };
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

export type PrerenderData = { prospectReport?: ProspectReport };

export const PrerenderDataContext = createContext<PrerenderData>({});

// Bild-, Diagramm- und Video-URLs dürfen nur auf lokale Portfolio-Medien zeigen.
export function istLokalerMedienpfad(pfad: unknown): pfad is string {
  return typeof pfad === 'string' && pfad.startsWith('/media/')
    && pfad.slice('/media/'.length).split('/').every(teil =>
      /^[A-Za-z0-9]/.test(teil) && !/[^A-Za-z0-9._-]/.test(teil));
}

const mediaManifest: MediaManifest = media;
for (const arbeitsprobe of Object.values(mediaManifest)) {
  const bilder = [arbeitsprobe.teaser, arbeitsprobe.diagram, ...arbeitsprobe.screenshots, ...(arbeitsprobe.additionalScreenshots ?? [])];
  const pfade = bilder.flatMap(bild => bild ? [bild.src] : []);
  if (arbeitsprobe.video) pfade.push(arbeitsprobe.video.src, arbeitsprobe.video.poster, arbeitsprobe.video.subtitles);
  for (const pfad of pfade) {
    if (!istLokalerMedienpfad(pfad)) throw new Error('Ungültiger lokaler Medienpfad im Portfolio.');
  }
}

// Nur der Laufbericht stammt aus dem inerten JSON-Block. Medien werden beim
// Build fest eingebunden und niemals aus DOM-Text übernommen.
export function readPrerenderData(): PrerenderData {
  const json = document.getElementById('portfolio-initial-data')?.textContent;
  return json ? { prospectReport: JSON.parse(json)?.prospectReport } : {};
}

export function useMedia(): MediaManifest {
  return mediaManifest;
}
