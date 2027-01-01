"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { useEffect, useState } from "react";
import type {
  ChronologySiteConfig,
  VolumeId,
  VolumeMeta,
  WorkEntry,
} from "@/data/portfolio2026";
import type { LightboxPlate } from "./DarkroomLightbox";
import { ProgressiveReelImage } from "./ProgressiveReelImage";

export type DrawerMode = "work" | "catalog" | "profile";

interface DossierDrawerProps {
  mode: DrawerMode | null;
  work: WorkEntry;
  allWorks: WorkEntry[];
  volumes: VolumeMeta[];
  site: ChronologySiteConfig;
  onChangeMode: (next: DrawerMode) => void;
  onClose: () => void;
  onSelectWork: (slug: string) => void;
  onOpenLightbox: (plates: LightboxPlate[], startIdx: number) => void;
}

export function DossierDrawer({
  mode,
  work,
  allWorks,
  volumes,
  site,
  onChangeMode,
  onClose,
  onSelectWork,
  onOpenLightbox,
}: DossierDrawerProps) {
  const [catalogFilter, setCatalogFilter] = useState<"all" | VolumeId>("all");
  const [copiedWechat, setCopiedWechat] = useState(false);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, onClose]);

  if (!mode) return null;

  const currentIdx = allWorks.findIndex((w) => w.slug === work.slug);
  const prevWork = allWorks[(currentIdx - 1 + allWorks.length) % allWorks.length];
  const nextWork = allWorks[(currentIdx + 1) % allWorks.length];
  const volumeMeta = volumes.find((v) => v.id === work.volume);

  const filteredWorks =
    catalogFilter === "all"
      ? allWorks
      : allWorks.filter((w) => w.volume === catalogFilter);

  const workPlates: LightboxPlate[] = [
    ...(work.media.gif
      ? [{ src: work.media.gif, caption: `${work.title} · 循环动态实录 GIF`, isGif: true }]
      : []),
    ...work.media.gallery.map((g) => ({ src: g.src, caption: g.caption })),
  ];

  const handleCopyWechat = async () => {
    try {
      await navigator.clipboard.writeText(site.wechat);
    } catch {
      // Fallback ignored; badge still reveals handle
    }
    setCopiedWechat(true);
    window.setTimeout(() => setCopiedWechat(false), 2400);
  };

  return (
    <div
      className="dx-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="作品与策展卷宗抽屉"
      onClick={onClose}
    >
      <div className="dx-drawer-wrap" onClick={(e) => e.stopPropagation()}>
        {/* Protruding Folded Paper Index Tabs */}
        <div className="dx-fold-tabs" role="tablist" aria-label="卷宗切换折耳">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "work"}
            className={`dx-fold-tab ${mode === "work" ? "active" : ""}`}
            onClick={() => onChangeMode("work")}
          >
            01 作品卷宗
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "catalog"}
            className={`dx-fold-tab ${mode === "catalog" ? "active" : ""}`}
            onClick={() => onChangeMode("catalog")}
          >
            02 全馆目录
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "profile"}
            className={`dx-fold-tab ${mode === "profile" ? "active" : ""}`}
            onClick={() => onChangeMode("profile")}
          >
            03 个人履历
          </button>
        </div>

        {/* Old Xuan-Paper Sheet */}
        <div className="dx-sheet">
          <div className="dx-sheet-topbar">
            <span className="dx-rubber-stamp">
              {mode === "work" && `ARCHIVE FILE · NO.${work.index}`}
              {mode === "catalog" && `CATALOG INDEX · ${allWorks.length} WORKS`}
              {mode === "profile" && `CURATOR DOSSIER · ${site.span}`}
            </span>
            <button type="button" className="dx-close-btn" onClick={onClose}>
              <X size={13} />
              <span>合卷 ESC</span>
            </button>
          </div>

          {/* ==================== TAB 1: WORK DOSSIER ==================== */}
          {mode === "work" && (
            <div>
              <div className="dx-heading-row">
                <div>
                  <div
                    style={{
                      fontFamily: "var(--dr-mono)",
                      fontSize: 10.5,
                      letterSpacing: "0.18em",
                      color: "var(--dr-paper-muted)",
                      marginBottom: 4,
                    }}
                  >
                    {volumeMeta?.code} · {volumeMeta?.title} · {work.date}
                  </div>
                  <h2 className="dx-title">{work.title}</h2>
                </div>
                <span className="dx-en-watermark">{work.enTitle}</span>
              </div>

              <p
                style={{
                  margin: "0 0 14px",
                  fontSize: 13.5,
                  color: "var(--dr-paper-muted)",
                }}
              >
                {work.subtitle} · {work.role}
              </p>

              <div className="dx-clue-thread" />

              {/* Primary Media Theater: Instant Still + Lightweight Looping Animated WebP */}
              <div className="dx-gif-stage">
                <ProgressiveReelImage
                  heroSrc={work.media.hero}
                  motionSrc={work.media.gif}
                  showMotion={Boolean(work.media.gif)}
                  alt={work.title}
                  contain
                  className=""
                  onClick={() => onOpenLightbox(workPlates, 0)}
                  style={{ cursor: "zoom-in" }}
                />
                <div className="dx-gif-bar">
                  <span>
                    {work.media.gif
                      ? "◆ 多镜循环动态实录 · 点击放大检视"
                      : "◆ 高清展陈母版 · 点击放大检视"}
                  </span>
                  <span>{work.medium}</span>
                </div>
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>01 / 创作阐述 · CURATORIAL STATEMENT</span>
              </div>
              <p className="dx-body-text">{work.concept}</p>

              <div className="dx-section-label">
                <span>✦</span>
                <span>02 / 技术管线与工艺 · PIPELINE & CRAFT</span>
              </div>
              <p className="dx-body-text">{work.pipeline}</p>

              <div className="dx-section-label">
                <span>✦</span>
                <span>03 / 规格台账 · TECHNICAL LEDGER</span>
              </div>
              <div className="dx-spec-ledger">
                <div className="dx-spec-row">
                  <span className="dx-spec-k">归档标记</span>
                  <span className="dx-spec-v">{work.badge}</span>
                </div>
                <div className="dx-spec-row">
                  <span className="dx-spec-k">主创署名</span>
                  <span className="dx-spec-v">{work.role}</span>
                </div>
                {work.specs.map((sp) => (
                  <div className="dx-spec-row" key={sp.label}>
                    <span className="dx-spec-k">{sp.label}</span>
                    <span className="dx-spec-v">{sp.value}</span>
                  </div>
                ))}
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>04 / 印相图版 · CONTACT SHEET（点击检视原图）</span>
              </div>
              <div className="dx-contact-grid">
                {work.media.gallery.map((plate, idx) => (
                  <button
                    type="button"
                    key={plate.src}
                    className="dx-contact-card"
                    onClick={() =>
                      onOpenLightbox(workPlates, work.media.gif ? idx + 1 : idx)
                    }
                  >
                    <img src={plate.src} alt={plate.caption} loading="lazy" />
                    <span className="dx-contact-cap">
                      {String(idx + 1).padStart(2, "0")} · {plate.caption}
                    </span>
                  </button>
                ))}
              </div>

              {/* Footer Permalink & Prev/Next Work Stepper */}
              <div
                style={{
                  marginTop: 28,
                  paddingTop: 18,
                  borderTop: "1px solid rgba(31,27,23,0.2)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    className="dx-close-btn"
                    onClick={() => onSelectWork(prevWork.slug)}
                  >
                    ← {prevWork.index} {prevWork.title}
                  </button>
                  <button
                    type="button"
                    className="dx-close-btn"
                    onClick={() => onSelectWork(nextWork.slug)}
                  >
                    {nextWork.index} {nextWork.title} →
                  </button>
                </div>
                <Link
                  href={`/portfolio/${work.slug}/`}
                  prefetch={false}
                  className="dx-close-btn"
                  style={{
                    background: "var(--dr-paper-ink)",
                    color: "var(--dr-paper)",
                    textDecoration: "none",
                  }}
                >
                  <span>打开独立长页档案</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: FULL 40-WORK CATALOG ==================== */}
          {mode === "catalog" && (
            <div>
              <div className="dx-heading-row">
                <h2 className="dx-title">全馆 {allWorks.length} 件作品档案总目</h2>
                <span className="dx-en-watermark">Complete 2023–2027 Index</span>
              </div>
              <p
                style={{
                  margin: "0 0 16px",
                  fontSize: 13,
                  color: "var(--dr-paper-muted)",
                  lineHeight: 1.7,
                }}
              >
                按沉浸与三维空间、实验性作品、影视动画、游戏作品与商业造物五大卷宗编目，获奖与旗舰代表置前，共 {allWorks.length} 件作品（其中 {allWorks.filter((w) => Boolean(w.media.gif)).length} 件含多镜循环 GIF 实录）。点击任意条目直接切入暗房主舞台。
              </p>

              <div className="dx-filter-strip">
                <button
                  type="button"
                  className={`dx-filter-pill ${catalogFilter === "all" ? "active" : ""}`}
                  onClick={() => setCatalogFilter("all")}
                >
                  全部 ({allWorks.length})
                </button>
                {volumes.map((v) => {
                  const cnt = allWorks.filter((w) => w.volume === v.id).length;
                  return (
                    <button
                      type="button"
                      key={v.id}
                      className={`dx-filter-pill ${catalogFilter === v.id ? "active" : ""}`}
                      onClick={() => setCatalogFilter(v.id)}
                    >
                      卷 {v.roman} · {v.shortLabel} ({cnt})
                    </button>
                  );
                })}
              </div>

              <div className="dx-catalog-list">
                {filteredWorks.map((item) => {
                  const active = item.slug === work.slug;
                  return (
                    <button
                      type="button"
                      key={item.slug}
                      className={`dx-catalog-row ${active ? "active" : ""}`}
                      onClick={() => {
                        onSelectWork(item.slug);
                        onClose();
                      }}
                    >
                      <span className="dx-cat-no">{item.index}</span>
                      <img
                        src={item.media.stamp}
                        alt={item.title}
                        className="dx-cat-thumb"
                        loading="lazy"
                        decoding="async"
                      />
                      <div>
                        <div className="dx-cat-title">
                          {item.awardFlag && (
                            <span
                              style={{
                                color: "var(--dr-seal)",
                                marginRight: 5,
                                fontSize: 12,
                              }}
                              title="获奖 / 展映代表"
                            >
                              ★
                            </span>
                          )}
                          {item.title}{" "}
                          <span
                            style={{
                              fontFamily: "var(--dr-italic)",
                              fontStyle: "italic",
                              fontWeight: 400,
                              fontSize: 12.5,
                              color: "var(--dr-paper-muted)",
                              marginLeft: 6,
                            }}
                          >
                            {item.enTitle}
                          </span>
                        </div>
                        <div className="dx-cat-sub">{item.subtitle}</div>
                      </div>
                      <div className="dx-cat-meta">
                        <span>{item.date}</span>
                        {item.media.gif ? (
                          <span className="dx-gif-tag">GIF LOOP</span>
                        ) : (
                          <span>4K PLATE</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: ARTIST DOSSIER & CHRONOLOGY ==================== */}
          {mode === "profile" && (
            <div>
              <div className="dx-profile-head">
                <div className="dx-portrait-frame">
                  <img src={site.portrait} alt={`${site.artistName} 肖像`} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "var(--dr-mono)",
                      fontSize: 10,
                      letterSpacing: "0.2em",
                      color: "var(--dr-seal)",
                      marginBottom: 6,
                    }}
                  >
                    ARTIST DOSSIER · {site.enName.toUpperCase()}
                  </div>
                  <h2 className="dx-title" style={{ marginBottom: 8 }}>
                    {site.artistName}
                  </h2>
                  <p
                    style={{
                      margin: "0 0 12px",
                      fontFamily: "var(--dr-serif)",
                      fontSize: 13.5,
                      color: "var(--dr-paper-muted)",
                    }}
                  >
                    {site.identityLine}
                  </p>
                  <p className="dx-body-text" style={{ fontSize: 13.5 }}>
                    {site.bio}
                  </p>
                </div>
              </div>

              <div className="dx-clue-thread" />

              <p
                style={{
                  margin: "0 0 16px",
                  paddingLeft: 14,
                  borderLeft: "2px solid var(--dr-seal)",
                  fontFamily: "var(--dr-serif)",
                  fontSize: 13.5,
                  lineHeight: 1.85,
                  color: "#382f27",
                }}
              >
                {site.statement}
              </p>

              {/* Contact Bar */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  marginBottom: 18,
                }}
              >
                <a
                  href={`mailto:${site.email}`}
                  className="dx-close-btn"
                  style={{ textDecoration: "none" }}
                >
                  EMAIL · {site.email}
                </a>
                <button type="button" className="dx-close-btn" onClick={handleCopyWechat}>
                  {copiedWechat ? <Check size={13} /> : <Copy size={13} />}
                  <span>
                    {copiedWechat ? `已复制微信号：${site.wechat}` : `WECHAT · ${site.wechat}`}
                  </span>
                </button>
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>01 / 研究与创作方向 · PRACTICE PILLARS</span>
              </div>
              <div className="dx-spec-ledger">
                {site.directions.map((dir) => (
                  <div className="dx-ledger-item" key={dir.code}>
                    <span className="dx-ledger-year">PILLAR {dir.code}</span>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 2 }}>
                        {dir.title}{" "}
                        <span
                          style={{
                            fontFamily: "var(--dr-italic)",
                            fontStyle: "italic",
                            fontWeight: 400,
                            fontSize: 12,
                            color: "var(--dr-paper-muted)",
                          }}
                        >
                          {dir.enTitle}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--dr-paper-muted)" }}>
                        {dir.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>02 / 教育背景与国家级研修 · EDUCATION & FELLOWSHIPS</span>
              </div>
              <div className="dx-spec-ledger">
                {site.education.map((ed) => (
                  <div className="dx-ledger-item" key={`${ed.period}-${ed.institution}`}>
                    <span className="dx-ledger-year">{ed.period}</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {ed.institution} · {ed.role}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--dr-paper-muted)", marginTop: 2 }}>
                        {ed.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>03 / 过往重要展览与获奖档案索引（2022–2026）</span>
              </div>
              <div className="dx-spec-ledger">
                {site.legacyHonors.map((h) => (
                  <div className="dx-ledger-item" key={`${h.year}-${h.event}-${h.work}`}>
                    <span className="dx-ledger-year">{h.year}</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>{h.event}</div>
                      <div style={{ fontSize: 12.5, color: "var(--dr-paper-muted)" }}>
                        {h.work} · {h.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>04 / 学术论文与会议宣读 · PUBLICATIONS</span>
              </div>
              <div className="dx-spec-ledger">
                {site.papers.map((p) => (
                  <div className="dx-ledger-item" key={p.no}>
                    <span className="dx-ledger-year">
                      {p.no} {p.year}
                    </span>
                    <div style={{ fontSize: 12.5, lineHeight: 1.7 }}>{p.citation}</div>
                  </div>
                ))}
              </div>

              <div className="dx-section-label">
                <span>✦</span>
                <span>05 / 高校教学与过往商业/文旅合作归档（2024–2026）</span>
              </div>
              <div className="dx-spec-ledger">
                {site.teaching.map((t) => (
                  <div className="dx-ledger-item" key={`${t.period}-${t.role}`}>
                    <span className="dx-ledger-year">{t.period}</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {t.institution} · {t.role}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--dr-paper-muted)" }}>
                        {t.detail}
                      </div>
                    </div>
                  </div>
                ))}
                {site.legacyCommissions.map((c) => (
                  <div className="dx-ledger-item" key={`${c.year}-${c.client}`}>
                    <span className="dx-ledger-year">{c.year}</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {c.client} · {c.project}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--dr-paper-muted)" }}>
                        {c.note}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
