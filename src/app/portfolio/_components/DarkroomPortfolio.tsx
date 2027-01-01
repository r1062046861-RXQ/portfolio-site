"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ChronologySiteConfig,
  VolumeId,
  VolumeMeta,
  WorkEntry,
} from "@/data/portfolio2026";
import { DarkroomEffects } from "./DarkroomEffects";
import { DarkroomLightbox, type LightboxPlate } from "./DarkroomLightbox";
import { DossierDrawer, type DrawerMode } from "./DossierDrawer";
import {
  preloadReelToCache,
  ProgressiveReelImage,
  type ReelLoadStatus,
  type ReelProgressInfo,
} from "./ProgressiveReelImage";

interface DarkroomPortfolioProps {
  site: ChronologySiteConfig;
  volumes: VolumeMeta[];
  works: WorkEntry[];
}

type ViewMode = "home" | "stage";

const NAV_EN_MAP: Record<VolumeId, string> = {
  experimental: "EXPERIMENTAL",
  cinema: "CINEMA",
  spatial: "SPATIAL VR",
  games: "GAMES",
  commercial: "COMMERCIAL",
};

const CONTAIN_HERO_SLUGS = new Set([
  "one-frame",
  "extra-time",
  "xishan-houqi",
  "dreamcore-classroom",
  "earth-baby-luckers",
  "yawu-hongya-ip",
  "xunmao-1956",
]);

const PORTRAIT_SECONDARY_SLUGS = new Set([
  "beihu-porcelain-kv",
  "bridge-of-magpies",
  "earth-baby-luckers",
  "shanhai-popup-book",
  "whos-on-duty-today",
  "wu-zee-ip",
  "xishan-houqi",
]);

export function DarkroomPortfolio({
  site,
  volumes,
  works,
}: DarkroomPortfolioProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("home");
  const [hoveredHomeVol, setHoveredHomeVol] = useState<VolumeId | null>(null);
  const [activeSlug, setActiveSlug] = useState<string>(works[0]?.slug ?? "");
  const [showGif, setShowGif] = useState<boolean>(true);
  const [reelStatus, setReelStatus] = useState<ReelLoadStatus>("still");
  const [reelProgress, setReelProgress] = useState<ReelProgressInfo>({
    percent: 0,
    loadedKB: 0,
    totalKB: 0,
    attempt: 0,
  });
  const [reelRetryToken, setReelRetryToken] = useState<number>(0);
  const [drawerMode, setDrawerMode] = useState<DrawerMode | null>(null);
  const [stagePhase, setStagePhase] = useState<"idle" | "leaving" | "entering">("idle");
  const [shutterOn, setShutterOn] = useState<boolean>(false);
  const [lightboxPlates, setLightboxPlates] = useState<LightboxPlate[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const stageFrameRef = useRef<HTMLDivElement | null>(null);
  const stampRailRef = useRef<HTMLElement | null>(null);
  const orbitRef = useRef<SVGSVGElement | null>(null);
  const ellipseRef = useRef<HTMLDivElement | null>(null);
  const wheelLockRef = useRef<number>(0);
  const switchTimerRef = useRef<number | null>(null);

  // Sync optional ?work=<slug> or ?volume=<volId> query param on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qWork = params.get("work");
    const qVol = params.get("volume");
    if (qWork && works.some((w) => w.slug === qWork)) {
      setActiveSlug(qWork);
      setViewMode("stage");
    } else if (qVol && volumes.some((v) => v.id === qVol)) {
      const first = works.find((w) => w.volume === qVol);
      if (first) {
        setActiveSlug(first.slug);
        setViewMode("stage");
      }
    }
  }, [works, volumes]);

  const activeWork = useMemo(
    () => works.find((w) => w.slug === activeSlug) ?? works[0],
    [works, activeSlug]
  );

  const activeVolume = useMemo(
    () => volumes.find((v) => v.id === activeWork.volume) ?? volumes[0],
    [volumes, activeWork.volume]
  );

  const volumeWorks = useMemo(
    () => works.filter((w) => w.volume === activeWork.volume),
    [works, activeWork.volume]
  );

  const volumeCards = useMemo(
    () =>
      volumes.map((v) => {
        const list = works.filter((w) => w.volume === v.id);
        return {
          meta: v,
          count: list.length,
          lead: list[0] ?? works[0],
        };
      }),
    [volumes, works]
  );

  const idxInVolume = Math.max(
    0,
    volumeWorks.findIndex((w) => w.slug === activeWork.slug)
  );
  const globalIdx = Math.max(
    0,
    works.findIndex((w) => w.slug === activeWork.slug)
  );

  const gifTotal = useMemo(
    () => works.filter((w) => Boolean(w.media.gif)).length,
    [works]
  );

  const overlayOpen = drawerMode !== null || lightboxIdx !== null;

  // Keep active stamp scrolled inside left rail (for 12-work volumes)
  useEffect(() => {
    if (viewMode !== "stage" || !stampRailRef.current) return;
    const activeEl = stampRailRef.current.querySelector<HTMLElement>(
      ".dr-stamp-btn.active"
    );
    activeEl?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [activeSlug, viewMode]);

  // Switch back to Portfolio Home Frontispiece with darkroom shutter flash
  const switchToHome = useCallback(() => {
    if (viewMode === "home") return;
    if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    setShutterOn(true);
    setStagePhase("leaving");
    switchTimerRef.current = window.setTimeout(() => {
      setViewMode("home");
      setShutterOn(false);
      setStagePhase("idle");
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }, 180);
  }, [viewMode]);

  // Cinema 450ms slide-out-left / slide-in-right + 160ms shutter flash switch
  const switchToSlug = useCallback(
    (nextSlug: string, instant = false) => {
      if (nextSlug === activeSlug && viewMode === "stage") return;
      if (switchTimerRef.current) {
        window.clearTimeout(switchTimerRef.current);
      }
      if (instant) {
        setActiveSlug(nextSlug);
        setViewMode("stage");
        setShowGif(true);
        setStagePhase("idle");
        return;
      }
      setShutterOn(true);
      setStagePhase("leaving");
      switchTimerRef.current = window.setTimeout(() => {
        setActiveSlug(nextSlug);
        setViewMode("stage");
        setShowGif(true);
        setShutterOn(false);
        setStagePhase("entering");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setStagePhase("idle");
          });
        });
      }, 210);
    },
    [activeSlug, viewMode]
  );

  const switchVolume = useCallback(
    (volId: VolumeId) => {
      const first = works.find((w) => w.volume === volId);
      if (first) switchToSlug(first.slug);
    },
    [works, switchToSlug]
  );

  const stepWork = useCallback(
    (delta: number) => {
      const next = works[(globalIdx + delta + works.length) % works.length];
      if (next) switchToSlug(next.slug);
    },
    [works, globalIdx, switchToSlug]
  );

  // Subtle 3-layer pointer parallax on orbits & halftone ellipse
  useEffect(() => {
    const fine =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;

    const onMove = (e: PointerEvent) => {
      if (overlayOpen) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      if (orbitRef.current) {
        orbitRef.current.style.transform = `translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
      }
      if (ellipseRef.current) {
        ellipseRef.current.style.transform = `rotate(-28deg) translate(${(-4 + nx * 1.4).toFixed(2)}%, ${(2 + ny * 1.2).toFixed(2)}%)`;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [overlayOpen]);

  // Keyboard & throttled desktop wheel navigation (active in Stage view only)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen || viewMode !== "stage") return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        stepWork(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        stepWork(-1);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (overlayOpen || viewMode !== "stage" || window.innerWidth <= 1120) return;
      if (Math.abs(e.deltaY) < 26) return;
      const now = performance.now();
      if (now - wheelLockRef.current < 650) return;
      wheelLockRef.current = now;
      stepWork(e.deltaY > 0 ? 1 : -1);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [overlayOpen, viewMode, stepWork]);

  const isGifActive = Boolean(activeWork.media.gif && showGif);

  // Quietly warm next work's lightweight hero & animated WebP into session blob cache
  useEffect(() => {
    if (viewMode !== "stage" || overlayOpen) return;
    if (isGifActive && reelStatus === "loading") return;
    const nextWork = works[(globalIdx + 1) % works.length];
    if (!nextWork) return;
    const timer = window.setTimeout(() => {
      const preloadHero = new window.Image();
      preloadHero.decoding = "async";
      preloadHero.src = nextWork.media.hero;
      if (nextWork.media.gif) {
        void preloadReelToCache(nextWork.media.gif);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [viewMode, overlayOpen, isGifActive, reelStatus, works, globalIdx]);

  // Note: temporary-dwelling now uses full-bleed 16:9 3x3 nine-grid & hero (zero letterbox!)
  const useContain = isGifActive
    ? activeWork.media.gifAspect !== "landscape" ||
      activeWork.slug === "extra-time"
    : CONTAIN_HERO_SLUGS.has(activeWork.slug);

  const isPortraitSecondary = PORTRAIT_SECONDARY_SLUGS.has(activeWork.slug);

  const openCurrentWorkLightbox = (startAtSecondary = false) => {
    const plates: LightboxPlate[] = [
      ...(activeWork.media.gif
        ? [{ src: activeWork.media.gif, caption: `${activeWork.title} · 循环动态实录 GIF`, isGif: true }]
        : []),
      ...activeWork.media.gallery.map((g) => ({ src: g.src, caption: g.caption })),
    ];
    setLightboxPlates(plates);
    setLightboxIdx(startAtSecondary && plates.length > 1 ? 1 : 0);
  };

  const progressPct = ((idxInVolume + 1) / Math.max(1, volumeWorks.length)) * 100;
  const activeAmbientVolume =
    viewMode === "home" ? hoveredHomeVol ?? "home" : activeWork.volume;

  return (
    <div
      className="dr-root dr-stage-locked"
      data-volume={activeAmbientVolume}
    >
      {/* Persistent Darkroom Optical Layers */}
      <div className="dr-edge-leak" aria-hidden="true" />
      <div className="dr-film-grain" aria-hidden="true" />
      <div className={`dr-shutter-flash ${shutterOn ? "on" : ""}`} aria-hidden="true" />

      {/* Concentric Celestial Orbital Arcs */}
      <svg
        ref={orbitRef}
        className="dr-orbits"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="640" cy="460" r="415" className="dr-orbit-path" />
        <circle cx="640" cy="460" r="565" className="dr-orbit-path-dashed" />
        <ellipse
          cx="620"
          cy="470"
          rx="640"
          ry="315"
          transform="rotate(-14 620 470)"
          className="dr-orbit-path"
        />
        <line
          x1="88"
          y1="0"
          x2="88"
          y2="900"
          stroke="rgba(187,168,147,0.08)"
          strokeWidth="0.8"
        />
        <circle cx="1115" cy="186" r="3" fill="rgba(219,111,57,0.55)" />
        <circle cx="242" cy="744" r="2.2" fill="rgba(234,224,208,0.38)" />
      </svg>

      {/* Dust Motes Canvas + 88px Optical Loupe Pointer + Click Star Ripple */}
      <DarkroomEffects
        overlayOpen={overlayOpen}
        lensStageRef={stageFrameRef}
        lensImageUrl={activeWork.media.hero}
      />

      {/* ==================== INVISIBLE DARKROOM MASTHEAD ==================== */}
      <header className="dr-masthead">
        <div className="dr-brand">
          <button
            type="button"
            className="dr-brand-home-btn"
            onClick={switchToHome}
            aria-label="返回作品集首页"
          >
            <span className="dr-seal-square" aria-hidden="true">
              任
            </span>
            <div className="dr-brand-copy">
              <span className="dr-brand-title">任玄奇作品集</span>
              <span className="dr-brand-sub">FOLIO · 2025–2027</span>
            </div>
          </button>
          <Link href="/" prefetch={false} className="dr-studio-back">
            ← 液态像素
          </Link>
        </div>

        {/* Home + 5 Curatorial Volume Nav */}
        <nav className="dr-vol-nav" aria-label="作品集首页与五大卷宗导航">
          <button
            type="button"
            className={`dr-vol-tab ${viewMode === "home" ? "active" : ""}`}
            onClick={switchToHome}
          >
            <span className="dr-vol-tab-zh">首页</span>
            <span className="dr-vol-tab-en">FRONTISPIECE</span>
          </button>
          {volumes.map((vol) => {
            const isActive = viewMode === "stage" && vol.id === activeWork.volume;
            return (
              <button
                type="button"
                key={vol.id}
                className={`dr-vol-tab ${isActive ? "active" : ""}`}
                onClick={() => switchVolume(vol.id)}
              >
                <span className="dr-vol-tab-zh">{vol.shortLabel}</span>
                <span className="dr-vol-tab-en">{NAV_EN_MAP[vol.id]}</span>
              </button>
            );
          })}
        </nav>

        {/* Minimal Editorial Utility Links */}
        <div className="dr-util-nav">
          <button
            type="button"
            className={`dr-util-btn ${drawerMode === "catalog" ? "active" : ""}`}
            onClick={() => setDrawerMode("catalog")}
          >
            全馆目录
          </button>
          <button
            type="button"
            className={`dr-util-btn ${drawerMode === "profile" ? "active" : ""}`}
            onClick={() => setDrawerMode("profile")}
          >
            个人履历
          </button>
        </div>
      </header>

      {/* ==================== VIEW 1: PORTFOLIO HOME FRONTISPIECE ==================== */}
      {viewMode === "home" ? (
        <main
          className={`dr-home-shell ${stagePhase === "leaving" ? "is-leaving" : ""}`}
          aria-label="作品集首页总序"
        >
          {/* Left Column: Rembrandt Portrait Aperture + Monumental Title + Manifesto */}
          <section className="dr-home-hero">
            <div className="dr-home-top-pair">
              <div className="dr-home-portrait-wrap">
                <div className="dr-home-portrait-halo" aria-hidden="true" />
                <div className="dr-home-portrait-frame">
                  <img
                    src={site.portrait}
                    alt={`${site.artistName} 艺术肖像`}
                  />
                </div>
                <span className="dr-home-portrait-tag" aria-hidden="true">
                  BEIJING · {site.span}
                </span>
              </div>

              <div className="dr-home-heading">
                <div className="dr-eyebrow">
                  <span className="dr-eyebrow-badge">DARKROOM FOLIO</span>
                  <span>·</span>
                  <span>FIVE VOLUMES</span>
                </div>
                <div className="dr-title-row">
                  <h1 className="dr-home-title-zh">任玄奇作品集</h1>
                  <span className="dr-title-seal" aria-hidden="true">
                    任
                  </span>
                </div>
                <span className="dr-home-title-en">Selected Works &amp; Worlds</span>
                <p className="dr-home-identity">{site.identityLine}</p>
              </div>
            </div>

            <div className="dr-fading-rule" aria-hidden="true" />

            <p className="dr-home-statement">{site.statement}</p>

            {/* Frameless Glowing Star Honors & Exhibitions Ledger */}
            <ul className="dr-home-honors" aria-label="重要展映与获奖">
              {site.honorsBanner.map((item) => (
                <li key={item}>
                  <span className="dr-star" aria-hidden="true">
                    ✦
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Archival Typographic Folio Micro-Bar */}
            <div className="dr-home-folio-bar">
              <span>
                <strong>0{volumes.length}</strong> VOLUMES
              </span>
              <span>·</span>
              <span>
                <strong>{works.length}</strong> WORKS
              </span>
              <span>·</span>
              <span>
                <strong>{gifTotal}</strong> LOOPING GIFS
              </span>
              <span>·</span>
              <span>AWARD-LED CURATION</span>
            </div>

            {/* Diegetic Controls: Arrow-Piercing CTA + Tilted Double-Ellipse Pill */}
            <div className="dr-cta-row">
              <button
                type="button"
                className="dr-btn-pierce"
                onClick={() => switchToSlug(works[0].slug)}
              >
                <span>步入展厅</span>
                <svg
                  className="dr-pierce-arrow"
                  viewBox="0 0 44 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="7"
                    x2="40"
                    y2="7"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M34 2L41 7L34 12"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="dr-btn-ellipses"
                onClick={() => setDrawerMode("catalog")}
              >
                全馆目录 ||
              </button>
            </div>

            <div className="dr-sublinks">
              <button
                type="button"
                className="dr-sublink-btn"
                onClick={() => setDrawerMode("profile")}
              >
                个人履历、学术论文与完整获奖年表 ↗
              </button>
              <span>·</span>
              <a
                href={`mailto:${site.email}`}
                className="dr-sublink-btn"
              >
                {site.email}
              </a>
            </div>
          </section>

          {/* Right Column: Frameless 5-Volume Interactive Darkroom Index */}
          <section className="dr-home-index" aria-label="五大卷宗导览">
            <div className="dr-home-index-head">
              <span className="dr-home-index-label">
                CURATORIAL INDEX · 五大策展卷宗（点击进入展厅）
              </span>
              <span className="dr-home-stamp-mark">
                05 VOLS · {works.length} ARCHIVES
              </span>
            </div>

            <div className="dr-home-volumes">
              {volumeCards.map(({ meta, count, lead }) => (
                <button
                  type="button"
                  key={meta.id}
                  className="dr-home-vol-row"
                  onMouseEnter={() => setHoveredHomeVol(meta.id)}
                  onMouseLeave={() => setHoveredHomeVol(null)}
                  onClick={() => switchVolume(meta.id)}
                >
                  <div className="dr-home-vol-num">
                    <span className="dr-home-vol-roman">{meta.roman}</span>
                    <span className="dr-home-vol-code">{meta.code}</span>
                  </div>

                  <div className="dr-home-vol-body">
                    <div className="dr-home-vol-titleline">
                      <span className="dr-home-vol-zh">{meta.title}</span>
                      <span className="dr-home-vol-en">{meta.enTitle}</span>
                      <span className="dr-home-vol-count">
                        {String(count).padStart(2, "0")} 件
                      </span>
                    </div>
                    <span className="dr-home-vol-featured">{meta.featuredLine}</span>
                  </div>

                  <div className="dr-home-vol-stamp" aria-hidden="true">
                    <img src={lead.media.stamp} alt="" />
                  </div>

                  <span className="dr-home-vol-arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              ))}
            </div>

            <div className="dr-home-index-foot">
              <span>获奖与核心旗舰前列编排 · 商业与文旅造物归卷 Ⅴ</span>
              <span>GIF LOOP + 2.0× LOUPE</span>
            </div>
          </section>
        </main>
      ) : (
        /* ==================== VIEW 2: DARKROOM EXHIBITION STAGE ==================== */
        <main className="dr-stage-shell">
          {/* Left: Staggered Perforated Postage-Stamp Orbital Index */}
          <aside
            ref={stampRailRef}
            className="dr-stamp-rail"
            aria-label="当前卷宗邮票索引"
          >
            {volumeWorks.map((item, idx) => {
              const active = item.slug === activeWork.slug;
              const staggerX = idx % 2 === 0 ? -9 : 10;
              const tilt = idx % 2 === 0 ? -2.6 : 2.3;
              return (
                <button
                  type="button"
                  key={item.slug}
                  className={`dr-stamp-btn ${active ? "active" : ""}`}
                  style={{
                    transform: `translateX(${staggerX}px) rotate(${active ? 0 : tilt}deg) scale(${active ? 1.08 : 1})`,
                  }}
                  onClick={() => switchToSlug(item.slug)}
                  title={`${item.index} · ${item.title}`}
                  aria-label={`切换到 ${item.title}`}
                  aria-current={active ? "true" : undefined}
                >
                  <img
                    src={item.media.stamp}
                    alt={item.title}
                    decoding="async"
                    className="dr-stamp-img"
                  />
                  <span className="dr-stamp-code">{item.index}</span>
                </button>
              );
            })}
          </aside>

          {/* Center-Left: Breaking-Silhouette Visual Stage */}
          <section
            className={`dr-visual-stage ${
              stagePhase === "leaving"
                ? "is-leaving"
                : stagePhase === "entering"
                  ? "is-entering"
                  : ""
            }`}
            aria-label="作品主视觉画幅"
          >
            {/* Tilted -28deg Caramel Halftone Dotted Ellipse Backdrop */}
            <div ref={ellipseRef} className="dr-halftone-ellipse" aria-hidden="true" />
            <div className="dr-ellipse-outer-ring" aria-hidden="true" />

            {/* Main Single-Arc Frame Breaking Out of the Ellipse */}
            <div
              ref={stageFrameRef}
              className="dr-arc-frame"
              onClick={() => openCurrentWorkLightbox(false)}
              role="button"
              tabIndex={0}
              aria-label={`放大检视 ${activeWork.title}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openCurrentWorkLightbox(false);
                }
              }}
            >
              {/* Only mount blurred backdrop when aspect ratio requires contain framing */}
              {useContain && (
                <img
                  src={activeWork.media.hero}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="dr-frame-ambient"
                />
              )}
              <ProgressiveReelImage
                heroSrc={activeWork.media.hero}
                motionSrc={activeWork.media.gif}
                showMotion={showGif}
                alt={`${activeWork.title} — ${activeWork.subtitle}`}
                contain={useContain}
                retryToken={reelRetryToken}
                onStatusChange={setReelStatus}
                onProgressChange={setReelProgress}
              />

              <div className="dr-frame-badge">
                <span className="dr-frame-badge-dot" />
                <span>
                  {isGifActive
                    ? reelStatus === "playing"
                      ? "LOOPING REEL · 实录循环"
                      : reelStatus === "error"
                        ? "4K STILL · 静帧保底"
                        : `LOADING REEL · ${Math.round(reelProgress.percent)}%`
                    : activeWork.media.gif
                      ? "4K STILL · 静帧原图"
                      : "4K ARCHIVAL PLATE"}
                </span>
                {isGifActive && reelStatus === "error" && (
                  <button
                    type="button"
                    className="dr-frame-badge-retry"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReelRetryToken((n) => n + 1);
                    }}
                  >
                    重试 ↻
                  </button>
                )}
              </div>

              <div className="dr-frame-loupe-hint">LOUPE 2.0× · 点击全屏</div>
            </div>

            {/* Taped Secondary Contact-Sheet Polaroid Overlapping Bottom-Left */}
            <button
              type="button"
              className={`dr-polaroid ${isPortraitSecondary ? "is-portrait" : ""}`}
              onClick={() => openCurrentWorkLightbox(true)}
              aria-label={`检视副图：${activeWork.media.secondaryCaption}`}
            >
              <img
                src={activeWork.media.secondary}
                alt={activeWork.media.secondaryCaption}
                decoding="async"
                className="dr-polaroid-img"
              />
              <span className="dr-polaroid-cap">{activeWork.media.secondaryCaption}</span>
            </button>
          </section>

          {/* Right: Frameless Editorial Panel (Zero Box Borders) */}
          <section
            className={`dr-editorial ${
              stagePhase === "leaving"
                ? "is-leaving"
                : stagePhase === "entering"
                  ? "is-entering"
                  : ""
            }`}
            aria-label="作品策展信息"
          >
            {/* Tilted Circular Chapter Stamp */}
            <div className="dr-chapter-stamp" aria-hidden="true">
              <span>{activeVolume.code}</span>
              <span>NO.{activeWork.index}</span>
            </div>

            <div className="dr-eyebrow">
              <span className="dr-eyebrow-badge">{activeVolume.code}</span>
              <span>·</span>
              <span>{activeWork.date}</span>
              <span>·</span>
              <span>{activeWork.badge}</span>
              {activeWork.awardFlag && (
                <span className="dr-eyebrow-award">★ 获奖 / 展映</span>
              )}
            </div>

            {/* 10:1 Monumental Serif Title + Cinnabar Seal + Tilted Italic Cross-Script */}
            <div className="dr-title-lockup">
              <div className="dr-title-row">
                <h1 className="dr-title-zh">{activeWork.title}</h1>
                <span className="dr-title-seal" aria-hidden="true">
                  {activeWork.sealChar}
                </span>
              </div>
              <span className="dr-title-en">{activeWork.enTitle}</span>
            </div>

            {/* Fading Metallic Rule with Centered Micro-Triangle */}
            <div className="dr-fading-rule" aria-hidden="true" />

            <p className="dr-subtitle">{activeWork.subtitle}</p>
            <p className="dr-summary">{activeWork.summary}</p>

            {/* Frameless Glowing Star Highlights */}
            <ul className="dr-highlights">
              {activeWork.highlights.map((hl) => (
                <li key={hl}>
                  <span className="dr-star" aria-hidden="true">
                    ✦
                  </span>
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            {/* 2px Luminous Filament Volume Progress */}
            <div className="dr-filament-wrap">
              <div className="dr-filament-track">
                <div
                  className="dr-filament-fill"
                  style={{ width: `${progressPct.toFixed(1)}%` }}
                />
              </div>
              <div className="dr-filament-meta">
                <span className="dr-filament-left">
                  卷 {activeVolume.roman} · {activeVolume.shortLabel} ·{" "}
                  {String(idxInVolume + 1).padStart(2, "0")} /{" "}
                  {String(volumeWorks.length).padStart(2, "0")}
                </span>
                <span className="dr-filament-right" title={activeWork.medium}>
                  {activeWork.medium}
                </span>
              </div>
            </div>

            {/* Diegetic Controls: Arrow-Piercing Button + Tilted Double-Ellipse Pill */}
            <div className="dr-cta-row">
              <button
                type="button"
                className="dr-btn-pierce"
                onClick={() => setDrawerMode("work")}
              >
                <span>展开卷宗</span>
                <svg
                  className="dr-pierce-arrow"
                  viewBox="0 0 44 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="7"
                    x2="40"
                    y2="7"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M34 2L41 7L34 12"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </svg>
              </button>

              {activeWork.media.gif ? (
                <button
                  type="button"
                  className={`dr-btn-ellipses ${isGifActive ? "is-active" : ""}`}
                  onClick={() => setShowGif((prev) => !prev)}
                >
                  {isGifActive ? "静帧细观 ||" : "动态 GIF ||"}
                </button>
              ) : (
                <button
                  type="button"
                  className="dr-btn-ellipses"
                  onClick={() => openCurrentWorkLightbox(false)}
                >
                  全屏图版 ||
                </button>
              )}
            </div>

            {/* Subtle Editorial Text Footlinks */}
            <div className="dr-sublinks">
              <Link
                href={`/portfolio/${activeWork.slug}/`}
                prefetch={false}
                className="dr-sublink-btn"
              >
                独立长页档案 ↗
              </Link>
              <span>·</span>
              <button
                type="button"
                className="dr-sublink-btn"
                onClick={() => setDrawerMode("catalog")}
              >
                全馆 {works.length} 件总目
              </button>
              <span>·</span>
              <button
                type="button"
                className="dr-sublink-btn"
                onClick={switchToHome}
              >
                返回首页总序
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ==================== 35MM CINEMA EDGE-CODE FOOTER ==================== */}
      <footer className="dr-edgecode-footer">
        {viewMode === "home" ? (
          <>
            <div className="dr-edgecode-left">
              <span>FRONTISPIECE</span>
              <span className="dr-edgecode-tri">▸</span>
              <span>0{volumes.length} VOLUMES</span>
              <span className="dr-edgecode-tri">▸</span>
              <span>{works.length} ARCHIVES</span>
            </div>

            <div className="dr-reel-stepper">
              <button
                type="button"
                className="dr-step-btn"
                onClick={() => switchToSlug(works[0].slug)}
              >
                ENTER VOL Ⅰ ▶
              </button>
            </div>

            <div className="dr-edgecode-right">
              {site.archiveCode} · {gifTotal} 组循环 GIF
            </div>
          </>
        ) : (
          <>
            <div className="dr-edgecode-left">
              <span>ARCHIVE</span>
              <span className="dr-edgecode-tri">▸</span>
              <span>
                {activeWork.index} / {String(works.length).padStart(2, "0")}
              </span>
              <span className="dr-edgecode-tri">▸</span>
              <span>{activeVolume.enTitle}</span>
            </div>

            <div className="dr-reel-stepper">
              <button
                type="button"
                className="dr-step-btn"
                onClick={() => stepWork(-1)}
                aria-label="上一件作品"
              >
                ◀ PREV
              </button>
              <button
                type="button"
                className="dr-step-btn"
                onClick={() => stepWork(1)}
                aria-label="下一件作品"
              >
                NEXT ▶
              </button>
            </div>

            <div className="dr-edgecode-right">
              滚轮 / ↑↓ 切幕 · {volumes.length} 卷 / {works.length} 件作品 · {gifTotal} 组循环 GIF
            </div>
          </>
        )}
      </footer>

      {/* ==================== 20% OLD XUAN-PAPER DOSSIER DRAWER ==================== */}
      <DossierDrawer
        mode={drawerMode}
        work={activeWork}
        allWorks={works}
        volumes={volumes}
        site={site}
        onChangeMode={(m) => setDrawerMode(m)}
        onClose={() => setDrawerMode(null)}
        onSelectWork={(slug) => switchToSlug(slug, true)}
        onOpenLightbox={(plates, idx) => {
          setLightboxPlates(plates);
          setLightboxIdx(idx);
        }}
      />

      {/* ==================== FULL-SCREEN DARKROOM LIGHTBOX ==================== */}
      <DarkroomLightbox
        plates={lightboxPlates}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />
    </div>
  );
}
