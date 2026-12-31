"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect } from "react";

export interface LightboxPlate {
  src: string;
  caption: string;
  isGif?: boolean;
}

interface DarkroomLightboxProps {
  plates: LightboxPlate[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIdx: number) => void;
}

export function DarkroomLightbox({
  plates,
  activeIndex,
  onClose,
  onNavigate,
}: DarkroomLightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        onNavigate((activeIndex - 1 + plates.length) % plates.length);
      }
      if (e.key === "ArrowRight") {
        onNavigate((activeIndex + 1) % plates.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, plates.length, onClose, onNavigate]);

  if (activeIndex === null || !plates[activeIndex]) return null;
  const item = plates[activeIndex];

  return (
    <div
      className="dr-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="高清图版检视"
      onClick={onClose}
    >
      <div className="dr-lb-bar" onClick={(e) => e.stopPropagation()}>
        <span>
          PLATE {String(activeIndex + 1).padStart(2, "0")} / {String(plates.length).padStart(2, "0")}
          {item.isGif ? " · LOOPING GIF" : " · ARCHIVAL PLATE"}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="dr-step-btn"
          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <X size={13} />
          <span>关闭 ESC</span>
        </button>
      </div>

      <div className="dr-lb-stage" onClick={(e) => e.stopPropagation()}>
        {plates.length > 1 && (
          <button
            type="button"
            className="dr-lb-nav"
            style={{ left: 8 }}
            aria-label="上一张图版"
            onClick={() => onNavigate((activeIndex - 1 + plates.length) % plates.length)}
          >
            <ChevronLeft size={18} />
          </button>
        )}
        <img src={item.src} alt={item.caption} />
        {plates.length > 1 && (
          <button
            type="button"
            className="dr-lb-nav"
            style={{ right: 8 }}
            aria-label="下一张图版"
            onClick={() => onNavigate((activeIndex + 1) % plates.length)}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      <div
        className="dr-lb-bar"
        style={{ justifyContent: "center", textAlign: "center", letterSpacing: "0.08em" }}
        onClick={(e) => e.stopPropagation()}
      >
        <span>{item.caption}</span>
      </div>
    </div>
  );
}
