import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentWorks,
  getWorkBySlug,
  VOLUMES,
  WORKS_2026,
} from "@/data/portfolio2026";
import { WorkArchivePage } from "../_components/WorkArchivePage";
import "../portfolio.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return WORKS_2026.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = getWorkBySlug(slug);
  if (!work) return { title: "作品未找到 | 任玄奇作品集" };
  return {
    title: `${work.title}（${work.enTitle}）| 任玄奇作品集`,
    description: `${work.subtitle} — ${work.summary}`,
  };
}

export default async function PortfolioWorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = getWorkBySlug(slug);
  if (!work) notFound();
  const volume = VOLUMES.find((v) => v.id === work.volume) ?? VOLUMES[0];
  const { prev, next } = getAdjacentWorks(work.slug);
  return <WorkArchivePage work={work} volume={volume} prev={prev} next={next} />;
}
