"use client";

import { useEffect, useRef, useState } from "react";

export type ReelLoadStatus = "still" | "loading" | "playing" | "error";

interface ProgressiveReelImageProps {
  heroSrc: string;
  motionSrc?: string;
  showMotion: boolean;
  alt: string;
  contain?: boolean;
  className?: string;
  retryToken?: number;
  onStatusChange?: (status: ReelLoadStatus) => void;
  onClick?: () => void;
  style?: React.CSSProperties;
}

const RETRY_DELAYS_MS = [850, 2200, 4500];

export function ProgressiveReelImage({
  heroSrc,
  motionSrc,
  showMotion,
  alt,
  contain = false,
  className = "dr-frame-media",
  retryToken = 0,
  onStatusChange,
  onClick,
  style,
}: ProgressiveReelImageProps) {
  const [motionReady, setMotionReady] = useState(false);
  const [motionFailed, setMotionFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const motionImgRef = useRef<HTMLImageElement | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  const wantMotion = Boolean(showMotion && motionSrc);

  // Reset state whenever work / motionSrc / manual retry changes
  useEffect(() => {
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setMotionReady(false);
    setMotionFailed(false);
    setAttempt(0);
  }, [motionSrc, showMotion, retryToken]);

  const effectiveMotionSrc =
    wantMotion && motionSrc
      ? attempt === 0 && retryToken === 0
        ? motionSrc
        : `${motionSrc}?r=${retryToken}-${attempt}`
      : null;

  // Handle already-cached instant load
  useEffect(() => {
    if (!effectiveMotionSrc) return;
    const img = motionImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setMotionReady(true);
      setMotionFailed(false);
    }
  }, [effectiveMotionSrc]);

  // Report current status to parent badge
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
    return () => {
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    };
  }, []);

  const handleMotionError = () => {
    if (attempt < RETRY_DELAYS_MS.length) {
      const delay = RETRY_DELAYS_MS[attempt];
      retryTimerRef.current = window.setTimeout(() => {
        setAttempt((a) => a + 1);
      }, delay);
    } else {
      setMotionFailed(true);
    }
  };

  const mediaClasses = `${className} ${contain ? "is-contain" : ""}`.trim();

  return (
    <div className="dr-reel-stack" onClick={onClick} style={style}>
      {/* Layer 1: Instant Lightweight 4K/HD Still — Zero Blank Void Ever */}
      <img
        key={`hero-${heroSrc}`}
        src={heroSrc}
        alt={alt}
        decoding="async"
        fetchPriority="high"
        className={mediaClasses}
      />

      {/* Layer 2: Lightweight Animated WebP — Crossfades In Only Once Fully Decoded */}
      {effectiveMotionSrc && !motionFailed && (
        <img
          ref={motionImgRef}
          key={`motion-${effectiveMotionSrc}`}
          src={effectiveMotionSrc}
          alt={alt}
          decoding="async"
          fetchPriority="high"
          className={`${mediaClasses} dr-reel-overlay ${motionReady ? "is-ready" : ""}`}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setMotionReady(true);
              setMotionFailed(false);
            }
          }}
          onError={handleMotionError}
        />
      )}
    </div>
  );
}
