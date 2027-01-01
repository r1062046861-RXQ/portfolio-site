"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import type { VolumeMeta, WorkEntry } from "@/data/portfolio2026";
import { DarkroomLightbox, type LightboxPlate } from "./DarkroomLightbox";
import {
  ProgressiveReelImage,
  type ReelLoadStatus,
  type ReelProgressInfo,
} from "./ProgressiveReelImage";

interface WorkArchivePageProps {
  work: WorkEntry;
  volume: VolumeMeta;
  prev: WorkEntry | null;
  next: WorkEntry | null;
}

export function WorkArchivePage({
  work,
  volume,
  prev,
  next,
}: WorkArchivePageProps) {
  const [showGif, setShowGif] = useState(true);
  const [reelStatus, setReelStatus] = useState<ReelLoadStatus>("still");
  const [reelProgress, setReelProgress] = useState<ReelProgressInfo>({
    percent: 0,
    loadedKB: 0,
    totalKB: 0,
    attempt: 0,
  });
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const plates: LightboxPlate[] = [
    ...(work.media.gif
      ? [{ src: work.media.gif, caption: `${work.title} · 循环动态实录`, isGif: true }]
      : []),
    ...work.media.gallery.map((g) => ({ src: g.src, caption: g.caption })),
  ];

  const isGif = Boolean(work.media.gif && showGif);

  return (
    <div className="dr-root" data-volume={work.volume}>
      <div className="dr-edge-leak" aria-hidden="true" />
      <div className="dr-film-grain" aria-hidden="true" />

      <header className="dr-masthead">
        <div className="dr-brand">
          <Link href="/portfolio/" prefetch={false} className="dr-brand-home-btn">
            <span className="dr-seal-square" aria-hidden="true">
              任
            </span>
            <div className="dr-brand-copy">
              <span className="dr-brand-title">任玄奇作品集</span>
              <span className="dr-brand-sub">ARCHIVE FILE · NO.{work.index}</span>
            </div>
          </Link>
        </div>

        <div
          style={{
            fontFamily: "var(--dr-mono)",
            fontSize: 10.5,
            letterSpacing: "0.2em",
            color: "var(--dr-muted)",
            textTransform: "uppercase",
          }}
        >
          {volume.code} · {volume.title}
        </div>

        <div className="dr-util-nav">
          <Link
            href={`/portfolio/?work=${work.slug}`}
            prefetch={false}
            className="dr-util-btn"
            style={{ textDecoration: "none" }}
          >
            ← 返回暗房主展厅
          </Link>
        </div>
      </header>

      <main className="dr-detail-page">
        {/* Darkroom Hero Header */}
        <section className="dr-detail-hero">
          <div
            className="dr-arc-frame"
            style={{ maxWidth: "100%", cursor: "zoom-in" }}
            onClick={() => setLightboxIdx(0)}
          >
            <img
              src={work.media.hero}
              alt=""
              aria-hidden="true"
              className="dr-frame-ambient"
            />
            <ProgressiveReelImage
              heroSrc={work.media.hero}
              motionSrc={work.media.gif}
              showMotion={showGif}
              alt={work.title}
              contain
              onStatusChange={setReelStatus}
              onProgressChange={setReelProgress}
            />
            <div className="dr-frame-badge">
              <span className="dr-frame-badge-dot" />
              <span>
                {isGif
                  ? reelStatus === "playing"
                    ? "LOOPING REEL · 实录循环"
                    : `LOADING REEL · ${Math.round(reelProgress.percent)}%`
                  : "4K ARCHIVAL PLATE"}
              </span>
            </div>
          </div>

          <div className="dr-editorial" style={{ paddingRight: 0 }}>
            <div className="dr-eyebrow">
              <span className="dr-eyebrow-badge">NO.{work.index}</span>
              <span>·</span>
              <span>{work.date}</span>
              <span>·</span>
              <span>{work.badge}</span>
            </div>

            <div className="dr-title-lockup">
              <div className="dr-title-row">
                <h1 className="dr-title-zh">{work.title}</h1>
                <span className="dr-title-seal" aria-hidden="true">
                  {work.sealChar}
                </span>
              </div>
              <span className="dr-title-en">{work.enTitle}</span>
            </div>

            <div className="dr-fading-rule" aria-hidden="true" />
            <p className="dr-subtitle">{work.subtitle}</p>
            <p className="dr-summary">{work.summary}</p>

            <ul className="dr-highlights">
              {work.highlights.map((hl) => (
                <li key={hl}>
                  <span className="dr-star">✦</span>
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            <div className="dr-cta-row">
              {work.media.gif && (
                <button
                  type="button"
                  className={`dr-btn-ellipses ${isGif ? "is-active" : ""}`}
                  onClick={() => setShowGif((p) => !p)}
                >
                  {isGif ? "切换静帧 ||" : "播放 GIF ||"}
                </button>
              )}
              <button
                type="button"
                className="dr-btn-pierce"
                onClick={() => setLightboxIdx(0)}
              >
                <span>全屏检视图版</span>
                <svg
                  className="dr-pierce-arrow"
                  viewBox="0 0 44 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <line x1="0" y1="7" x2="40" y2="7" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M34 2L41 7L34 12" stroke="currentColor" strokeWidth="1.2" fill="none" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* Old Xuan-Paper Archival Monograph Spread */}
        <article className="dr-detail-dossier">
          <div className="dx-sheet-topbar">
            <span className="dx-rubber-stamp">
              ARCHIVAL MONOGRAPH · {volume.code} · NO.{work.index}
            </span>
            <span
              style={{
                fontFamily: "var(--dr-mono)",
                fontSize: 11,
                color: "var(--dr-paper-muted)",
              }}
            >
              {work.role}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 32,
            }}
          >
            <div>
              <div className="dx-section-label" style={{ marginTop: 0 }}>
                <span>✦</span>
                <span>01 / 创作阐述 · CURATORIAL CONCEPT</span>
              </div>
              <p className="dx-body-text">{work.concept}</p>

              <div className="dx-section-label">
                <span>✦</span>
                <span>02 / 技术管线 · TECHNICAL PIPELINE</span>
              </div>
              <p className="dx-body-text">{work.pipeline}</p>
            </div>

            <div>
              <div className="dx-section-label" style={{ marginTop: 0 }}>
                <span>✦</span>
                <span>03 / 规格台账 · TECHNICAL LEDGER</span>
              </div>
              <div className="dx-spec-ledger">
                <div className="dx-spec-row">
                  <span className="dx-spec-k">创作时间</span>
                  <span className="dx-spec-v">{work.date}</span>
                </div>
                <div className="dx-spec-row">
                  <span className="dx-spec-k">归属卷宗</span>
                  <span className="dx-spec-v">
                    卷 {volume.roman} · {volume.title}
                  </span>
                </div>
                <div className="dx-spec-row">
                  <span className="dx-spec-k">媒介规格</span>
                  <span className="dx-spec-v">{work.medium}</span>
                </div>
                {work.specs.map((sp) => (
                  <div className="dx-spec-row" key={sp.label}>
                    <span className="dx-spec-k">{sp.label}</span>
                    <span className="dx-spec-v">{sp.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="dx-clue-thread" />

          <div className="dx-section-label">
            <span>✦</span>
            <span>04 / 全套高清印相图版 · ARCHIVAL PLATES（点击放大）</span>
          </div>
          <div className="dx-contact-grid">
            {work.media.gallery.map((plate, idx) => (
              <button
                type="button"
                key={plate.src}
                className="dx-contact-card"
                onClick={() => setLightboxIdx(work.media.gif ? idx + 1 : idx)}
              >
                <img src={plate.src} alt={plate.caption} loading="lazy" />
                <span className="dx-contact-cap">
                  PLATE {String(idx + 1).padStart(2, "0")} · {plate.caption}
                </span>
              </button>
            ))}
          </div>
        </article>

        {/* Bottom Prev/Next Navigation */}
        <nav
          aria-label="上下作品切换"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 16,
            marginTop: 32,
          }}
        >
          {prev && (
            <Link
              href={`/portfolio/${prev.slug}/`}
              prefetch={false}
              className="dr-step-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 16px",
                textDecoration: "none",
              }}
            >
              <ArrowLeft size={14} />
              <span>
                上一卷 · {prev.index} {prev.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              href={`/portfolio/${next.slug}/`}
              prefetch={false}
              className="dr-step-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 16px",
                textDecoration: "none",
              }}
            >
              <span>
                下一卷 · {next.index} {next.title}
              </span>
              <ArrowRight size={14} />
            </Link>
          )}
        </nav>
      </main>

      <DarkroomLightbox
        plates={plates}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(nextIdx) => setLightboxIdx(nextIdx)}
      />
    </div>
  );
}
