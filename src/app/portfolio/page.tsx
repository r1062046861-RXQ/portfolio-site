import type { Metadata } from "next";
import { SITE_PROFILE, VOLUMES, WORKS_2026 } from "@/data/portfolio2026";
import { DarkroomPortfolio } from "./_components/DarkroomPortfolio";
import "./portfolio.css";

export const metadata: Metadata = {
  title: "任玄奇作品集 | 2025–2027 暗房星轨五卷策展档案",
  description:
    "任玄奇个人作品集（2025—2027）：按沉浸与三维空间、实验性作品、影视动画、游戏作品、商业与造物五大卷宗编目，展出 40 件核心作品及 31 组多镜循环 GIF。",
};

export default function PortfolioPage() {
  return (
    <DarkroomPortfolio
      site={SITE_PROFILE}
      volumes={VOLUMES}
      works={WORKS_2026}
    />
  );
}
