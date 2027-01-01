"use client";

import { useEffect, useRef, useState } from "react";

export type ReelLoadStatus = "still" | "loading" | "playing" | "error";

export interface ReelProgressInfo {
  percent: number;
  loadedKB: number;
  totalKB: number;
  attempt: number;
}

interface ProgressiveReelImageProps {
  heroSrc: string;
  motionSrc?: string;
  showMotion: boolean;
  alt: string;
  contain?: boolean;
  className?: string;
  retryToken?: number;
  onStatusChange?: (status: ReelLoadStatus) => void;
  onProgressChange?: (info: ReelProgressInfo) => void;
  onClick?: () => void;
  style?: React.CSSProperties;
}

const RETRY_DELAYS_MS = [850, 2200, 4500];

// Session-level blob URL cache so revisiting or preloaded neighbor works play in 0ms
const OBJECT_URL_CACHE = new Map<string, string>();
const INFLIGHT_PRELOADS = new Set<string>();

export async function preloadReelToCache(url: string): Promise<void> {
  if (!url || OBJECT_URL_CACHE.has(url) || INFLIGHT_PRELOADS.has(url)) return;
  if (typeof window === "undefined" || window.location.protocol === "file:") return;
  INFLIGHT_PRELOADS.add(url);
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const blob = await res.blob();
    if (!OBJECT_URL_CACHE.has(url)) {
      OBJECT_URL_CACHE.set(url, URL.createObjectURL(blob));
    }
  } catch {
    // Silent background preload failure
  } finally {
    INFLIGHT_PRELOADS.delete(url);
  }
}

export function ProgressiveReelImage({
  heroSrc,
  motionSrc,
  showMotion,
  alt,
  contain = false,
  className = "dr-frame-media",
  retryToken = 0,
  onStatusChange,
  onProgressChange,
  onClick,
  style,
}: ProgressiveReelImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(null);
  const [motionReady, setMotionReady] = useState(false);
  const [motionFailed, setMotionFailed] = useState(false);
  const [progress, setProgress] = useState<ReelProgressInfo>({
    percent: 0,
    loadedKB: 0,
    totalKB: 0,
    attempt: 0,
  });

  const retryTimerRef = useRef<number | null>(null);
  const wantMotion = Boolean(showMotion && motionSrc);

  // Stream motion WebP with true byte-level progress + 3x backoff retry
  useEffect(() => {
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    if (!wantMotion || !motionSrc) {
      setResolvedSrc(null);
      setMotionReady(false);
      setMotionFailed(false);
      setProgress({ percent: 0, loadedKB: 0, totalKB: 0, attempt: 0 });
      return;
    }

    // Instant 0ms playback if already cached this session
    const cached = OBJECT_URL_CACHE.get(motionSrc);
    if (cached && retryToken === 0) {
      setResolvedSrc(cached);
      setMotionFailed(false);
      setProgress({ percent: 100, loadedKB: 0, totalKB: 0, attempt: 0 });
      return;
    }

    // Fallback for file:// local inspection where fetch is blocked
    if (typeof window !== "undefined" && window.location.protocol === "file:") {
      setResolvedSrc(motionSrc);
      setMotionFailed(false);
      setProgress({ percent: 85, loadedKB: 0, totalKB: 0, attempt: 0 });
      return;
    }

    let cancelled = false;
    let controller: AbortController | null = null;
    let trickleTimer: number | null = null;

    setResolvedSrc(null);
    setMotionReady(false);
    setMotionFailed(false);
    setProgress({ percent: 6, loadedKB: 0, totalKB: 0, attempt: 0 });

    const runFetch = async (attemptIdx: number) => {
      if (cancelled) return;
      controller = new AbortController();
      const fetchUrl =
        attemptIdx === 0 && retryToken === 0
          ? motionSrc
          : `${motionSrc}?r=${retryToken}-${attemptIdx}`;

      // Gentle initial visual trickle until first chunk arrives
      let hasByteProgress = false;
      if (trickleTimer) window.clearInterval(trickleTimer);
      trickleTimer = window.setInterval(() => {
        if (cancelled || hasByteProgress) return;
        setProgress((prev) => ({
          ...prev,
          attempt: attemptIdx,
          percent: Math.min(82, prev.percent + Math.max(1.5, (84 - prev.percent) * 0.14)),
        }));
      }, 160);

      try {
        const res = await fetch(fetchUrl, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const contentLenHeader = res.headers.get("content-length");
        const totalBytes = contentLenHeader ? parseInt(contentLenHeader, 10) : 0;
        const totalKB = totalBytes > 0 ? Math.max(1, Math.round(totalBytes / 1024)) : 0;

        let blob: Blob;
        if (res.body && typeof res.body.getReader === "function") {
          const reader = res.body.getReader();
          const chunks: Uint8Array<ArrayBuffer>[] = [];
          let received = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (cancelled) {
              reader.cancel().catch(() => {});
              return;
            }
            if (done) break;
            if (value) {
              chunks.push(value);
              received += value.byteLength;
              if (totalBytes > 0) {
                hasByteProgress = true;
                const pct = Math.min(99, Math.max(6, Math.round((received / totalBytes) * 100)));
                setProgress({
                  percent: pct,
                  loadedKB: Math.round(received / 1024),
                  totalKB,
                  attempt: attemptIdx,
                });
              } else {
                setProgress((prev) => ({
                  ...prev,
                  loadedKB: Math.round(received / 1024),
                  totalKB: 0,
                  attempt: attemptIdx,
                }));
              }
            }
          }
          blob = new Blob(chunks, {
            type: res.headers.get("content-type") || "image/webp",
          });
        } else {
          blob = await res.blob();
        }

        if (cancelled) return;
        if (trickleTimer) {
          window.clearInterval(trickleTimer);
          trickleTimer = null;
        }

        const prevCached = OBJECT_URL_CACHE.get(motionSrc);
        const objectUrl = prevCached ?? URL.createObjectURL(blob);
        if (!prevCached) OBJECT_URL_CACHE.set(motionSrc, objectUrl);

        const finalKB = Math.max(1, Math.round(blob.size / 1024));
        setProgress({
          percent: 100,
          loadedKB: finalKB,
          totalKB: totalKB || finalKB,
          attempt: attemptIdx,
        });
        setResolvedSrc(objectUrl);
      } catch {
        if (cancelled) return;
        if (trickleTimer) {
          window.clearInterval(trickleTimer);
          trickleTimer = null;
        }
        if (attemptIdx < RETRY_DELAYS_MS.length) {
          setProgress((prev) => ({ ...prev, attempt: attemptIdx + 1 }));
          retryTimerRef.current = window.setTimeout(() => {
            runFetch(attemptIdx + 1);
          }, RETRY_DELAYS_MS[attemptIdx]);
        } else {
          setMotionFailed(true);
        }
      }
    };

    runFetch(0);

    return () => {
      cancelled = true;
      controller?.abort();
      if (trickleTimer) window.clearInterval(trickleTimer);
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    };
  }, [wantMotion, motionSrc, retryToken]);

  // Notify parent status & progress
  useEffect(() => {
    if (!onStatusChange) return;
    if (!wantMotion) {
      onStatusChange("still");
    } else if (motionReady) {
      onStatusChange("playing");
    } else if (motionFailed) {
      onStatusChange("error");
    } else {
      onStatusChange("loading");
    }
  }, [wantMotion, motionReady, motionFailed, onStatusChange]);

  useEffect(() => {
    onProgressChange?.(progress);
  }, [progress, onProgressChange]);

  const mediaClasses = `${className} ${contain ? "is-contain" : ""}`.trim();
  const showProgressBar = wantMotion && !motionReady && !motionFailed;
  const pctRounded = Math.min(100, Math.max(0, Math.round(progress.percent)));

  return (
    <div className="dr-reel-stack" onClick={onClick} style={style}>
      {/* Layer 1: Instant Lightweight HD Still — Zero Blank Void Ever */}
      <img
        key={`hero-${heroSrc}`}
        src={heroSrc}
        alt={alt}
        decoding="async"
        fetchPriority="high"
        className={mediaClasses}
      />

      {/* Layer 2: Streamed Animated WebP — Crossfades In Only Once Fully Decoded */}
      {resolvedSrc && !motionFailed && (
        <img
          key={`motion-${resolvedSrc}`}
          src={resolvedSrc}
          alt={alt}
          decoding="async"
          className={`${mediaClasses} dr-reel-overlay ${motionReady ? "is-ready" : ""}`}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setMotionReady(true);
              setMotionFailed(false);
            }
          }}
          onError={() => setMotionFailed(true)}
        />
      )}

      {/* Layer 3: Darkroom Tungsten Filament Loading Progress Bar */}
      <div
        className={`dr-reel-progress ${showProgressBar ? "is-visible" : ""}`}
        aria-hidden={!showProgressBar}
      >
        <div className="dr-reel-progress-readout">
          <span className="dr-reel-progress-label">
            {progress.attempt > 0
              ? `RECONNECT ${progress.attempt}/${RETRY_DELAYS_MS.length}`
              : "LOADING REEL"}
          </span>
          <span className="dr-reel-progress-pct">{pctRounded}%</span>
          {progress.totalKB > 0 && (
            <span className="dr-reel-progress-kb">
              {progress.loadedKB} / {progress.totalKB} KB
            </span>
          )}
        </div>
        <div className="dr-reel-progress-track">
          <div
            className="dr-reel-progress-fill"
            style={{ width: `${pctRounded}%` }}
          />
        </div>
      </div>
    </div>
  );
}
