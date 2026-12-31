import { SITE_PROFILE, VOLUMES } from "./site";
import { WORKS_2026 } from "./works";
import type { VolumeId, WorkEntry } from "./schema";

export * from "./schema";
export { SITE_PROFILE, VOLUMES, WORKS_2026 };

export function getWorkBySlug(slug: string): WorkEntry | undefined {
  return WORKS_2026.find((w) => w.slug === slug);
}

export function getWorksByVolume(volume: VolumeId): WorkEntry[] {
  return WORKS_2026.filter((w) => w.volume === volume);
}

export function getAdjacentWorks(slug: string): {
  prev: WorkEntry | null;
  next: WorkEntry | null;
} {
  const idx = WORKS_2026.findIndex((w) => w.slug === slug);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: idx > 0 ? WORKS_2026[idx - 1] : WORKS_2026[WORKS_2026.length - 1],
    next: idx < WORKS_2026.length - 1 ? WORKS_2026[idx + 1] : WORKS_2026[0],
  };
}
