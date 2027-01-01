import type { ChronologySiteConfig, VolumeMeta } from "./schema";

export const VOLUMES: VolumeMeta[] = [
  {
    id: "spatial",
    roman: "Ⅰ",
    code: "VOL / 01",
    title: "沉浸与三维空间",
    enTitle: "VR, 3D & Interactive Space",
    shortLabel: "沉浸空间",
    tagline: "VR 微缩剧场 · 真三维山水 · 山海立体书 · 离轴传送门",
    description:
      "涵盖 PICO/Quest 3 双端 VR 微缩剧场、360° 环形大空间、中美协《山海经》立体书、Blender 5.2 真三维范宽山水、非遗光学戏台与多视角 3DGS 重建。",
    featuredLine: "一平方米的天气 · 折山叠海 · 纸上风潮 360° · 溪山候气 · 秦影亮子",
  },
  {
    id: "experimental",
    roman: "Ⅱ",
    code: "VOL / 02",
    title: "实验性作品",
    enTitle: "Experimental Art & Film",
    shortLabel: "实验性",
    tagline: "全国美展三联屏 · CCF计算艺术 · 强化学习身体 · 梦核考古",
    description:
      "以第十四届全国美展《坍缩》、首届 CCF 计算艺术大展《苏醒》与优秀毕设《千禧幻像合成器》领衔，涵盖三联屏 CAVE、真实重力强化学习、几何视听蒙太奇与全自动 AI 导演实验。",
    featuredLine: "坍缩（全国美展）· 苏醒（CCF）· 千禧幻像合成器 · 暂住于此 · 请站好",
  },
  {
    id: "cinema",
    roman: "Ⅲ",
    code: "VOL / 03",
    title: "影视动画",
    enTitle: "Cinema & Animation",
    shortLabel: "影视动画",
    tagline: "毛毡定格戏曲 · 纯二维寓言 · 历史与民俗童话 · 科影动画",
    description:
      "以第十六届北京国际电影节《桥渡牵牛织女星》毛毡定格版领衔，呈现纯二维手绘寓言短片《加试》、手作毛毡定格故事动画及金鸡 AI 影展 Canvas 2D 程序化科普剧情动画。",
    featuredLine: "桥渡牵牛织女星（毛毡版）· 加试 · 轮到你了 · 黄粱一梦 · 雕刻",
  },
  {
    id: "games",
    roman: "Ⅳ",
    code: "VOL / 04",
    title: "游戏作品",
    enTitle: "Independent Games",
    shortLabel: "游戏",
    tagline: "中医实光肉鸽 · 像素动作 · 二十四节气卡牌 · 绘本经营 · 3D物理掌机",
    description:
      "五款风格迥异的原创独立游戏：水墨 2.5D 中医卡牌《五行医道》、Unity 6 像素肉鸽《羽冠勇者团》、二十四节气策略卡牌《四时农博弈》、绘本排班手游《今天谁上班》与 Godot 物理掌机《水中套圈 8090》。",
    featuredLine: "五行医道 · 羽冠勇者团 · 四时农博弈 · 今天谁上班 · 水中套圈 8090",
  },
  {
    id: "commercial",
    roman: "Ⅴ",
    code: "VOL / 05",
    title: "商业与造物",
    enTitle: "Commercial & Brand Craft",
    shortLabel: "商业造物",
    tagline: "品牌 3D IP 全案 · 工业文创重器 · 文旅视觉与城市宣传短片",
    description:
      "归集面向商业品牌、潮玩衍生、公共文旅与文创开发的完整落地案例，贯通纯四边面 3D 建模、360° 潮玩转台、东方书案造物及城市文旅宣传影像。",
    featuredLine: "乌小吱 · 地球宝贝 · 燕尾镇风台 · 国清云海 · 雅屋 · 龙象经纬",
  },
];

export const SITE_PROFILE: ChronologySiteConfig = {
  archiveCode: "RXQ · DARKROOM FOLIO · 2023–2027",
  span: "2023 — 2027",
  artistName: "任玄奇",
  enName: "Ren Xuanqi",
  identityLine: "北京电影学院博士研究生（在读）｜ 数字艺术 · 虚拟现实 · 影视动画与独立游戏",
  portrait: "/portfolio-2026/meta/portrait.webp",
  bio: "北京电影学院在读博士、青年学者、动画导演与技术美术创作者。聚焦人工智能时代的实验影像、三维大场景空间重建、虚拟现实沉浸叙事与独立游戏开发。作品多次入选第十六届北京国际电影节、第十四届全国美展、首届中国数字艺术大展及首届 CCF 计算艺术大展等国家级展览。",
  statement:
    "在生成式模型高速迭代的当下，创作的锚点正从「单帧奇观」转向「空间秩序、物理因果与可交互的造物」。本馆按沉浸与三维空间、实验性作品、影视动画、游戏及商业造物五卷编目，完整呈现在 2023–2027 年间跨越空间、影像、动画与游戏引擎的核心创作。",
  honorsBanner: [
    "第十六届北京国际电影节 · 无界∞沉浸单元",
    "第十四届全国美术作品展览",
    "首届中国数字艺术大展（中国美术馆）",
    "首届 CCF 计算艺术大展",
    "第七届海南岛国际电影节",
  ],
  email: "1062046861@qq.com",
  wechat: "r1062046861",
  website: "https://renxuanqi.top",
  directions: [
    {
      code: "01",
      title: "实验影像与叙事动画",
      enTitle: "Experimental & Cinema",
      detail: "三联屏与 CAVE 空间影像、毛毡定格戏曲动画、移轴微缩定格、纯二维哲思短片与强化学习物理实验艺术。",
    },
    {
      code: "02",
      title: "沉浸式 VR 与三维大空间",
      enTitle: "VR & 3D Spatial Worlds",
      detail: "Unity 6 VR/MR 微缩剧场、360° 环形大空间、Blender 5.2 真三维水墨重建、WebGL2 实时着色器与多视角 3DGS。",
    },
    {
      code: "03",
      title: "独立游戏与商业品牌造物",
      enTitle: "Games & Brand Craft",
      detail: "全栈 2.5D 实光卡牌与 PPU=16 像素动作肉鸽研发、100% 四边面可量产潮玩 IP、东方工业文创与文旅全案。",
    },
  ],
  education: [
    {
      period: "2026 — 至今",
      institution: "北京电影学院",
      role: "博士研究生（在读）｜ 北京",
      detail: "研究方向：虚拟现实、沉浸式媒介感知与生成式 AI 时代的实验影像及空间艺术。",
    },
    {
      period: "2022 — 2025",
      institution: "天津美术学院",
      role: "跨媒体艺术专业 · 硕士研究生 ｜ 天津",
      detail: "硕士论文《梦核美学：伯明翰学派视角下的跨媒介符号与视觉表达研究》；毕业作品《千禧幻像合成器》获 2025 优秀毕业作品。",
    },
    {
      period: "2025",
      institution: "国家艺术基金 · 沉浸式交互动漫人工智能创作人才培养",
      role: "入选学员 · 中国动漫集团",
      detail: "深入研究沉浸式交互机制、实时叙事架构与生成式人工智能视觉开发管线。",
    },
    {
      period: "2023 — 2024",
      institution: "国家艺术基金 · 数字博物馆数字艺术人才培训",
      role: "驻地学员 · 文旅部艺术发展中心",
      detail: "聚焦数字博物馆展陈、三维空间视觉开发与文化数字化活化。",
    },
  ],
  teaching: [
    {
      period: "2024 — 2026",
      institution: "天津美术学院",
      role: "《人工智能艺术》通识课程教师",
      detail: "连续三年承担课程教学，系统讲授生成式视觉原理、多模态工具链工作流与数字艺术方法。",
    },
    {
      period: "2025",
      institution: "天津美术学院",
      role: "人工智能艺术高级研修班 · 艺术创作教师",
      detail: "指导研修学员完成多模态工作流搭建、定制模型训练与 AI 实验影像制作。",
    },
  ],
  papers: [
    {
      no: "[1]",
      year: "2026.12",
      citation: "任玄奇.《弱影像的再生成：论生成式增强中的历史痕迹重组》，2026 清华大学美术学院国际博士生论坛入围论文.",
    },
    {
      no: "[2]",
      year: "2026.11",
      citation: "任玄奇，吴于枫.《从单帧逼真到空间关系：人工智能空间艺术的可控生成与创作主体性》，数字文化产业学术年会暨第五届文化元宇宙大会（同济大学，2026.11）.",
    },
    {
      no: "[3]",
      year: "2025.06",
      citation: "任玄奇.《梦核美学：伯明翰学派视角下的跨媒介符号与视觉表达研究》[D]. 天津美术学院，2025.",
    },
    {
      no: "[4]",
      year: "2025",
      citation: "任玄奇，常睿.《媒介考古：技术缺陷下的影像认知重构》，北京国际电影节第六届国际青年学者论坛（北京师范大学，2025）.",
    },
    {
      no: "[5]",
      year: "2025",
      citation: "任玄奇，吴于枫.《从弱影像到提示词：AIGC 时代梦核美学的算法收编与作者性危机》，第十届网络社会年会青年学者论坛（中国美术学院，2025）.",
    },
    {
      no: "[6]",
      year: "2025",
      citation: "任玄奇，王熠.《人工智能图像生成技术下的杨柳青木版年画非遗数字化焕新研究》，第二届新媒体与非物质文化遗产学术论坛（中央民族大学，2025）.",
    },
    {
      no: "[7]",
      year: "2024",
      citation: "任玄奇.《三维游戏“一公米线上实体店”建设研究》[J]. 教育前沿.",
    },
  ],
  legacyHonors: [
    { year: "2026", event: "第十六届北京国际电影节 · 无界∞沉浸单元", work: "毛毡定格戏曲动画 / VR《桥渡牵牛织女星》", category: "国际 A 类电影节" },
    { year: "2025", event: "首届中国计算机学会计算艺术大展（CCAC）", work: "实验影像《苏醒》", category: "国家级大展" },
    { year: "2025", event: "第七届海南岛国际电影节 · 实验影像单元（未来影像展）", work: "三屏 AI 实验影像《坍缩》", category: "国际电影节" },
    { year: "2025", event: "天津美术学院 2025 毕业季优秀毕业作品", work: "实验影像《千禧幻像合成器》", category: "学院奖项" },
    { year: "2024", event: "第十四届全国美术作品展览（实验艺术、数字艺术与动画展区）", work: "三屏实验影像《坍缩》", category: "国家级美展" },
    { year: "2024", event: "首届中国数字艺术大展（中国美术家协会 / 中国美术馆）", work: "生成艺术《生物炼金术》", category: "国家级大展" },
    { year: "2024", event: "北京国际摄影周暨首届青年影像艺术 100 展", work: "实验影像《坍缩》", category: "国家级影像展" },
    { year: "2024", event: "天津美术学院美术馆专题展", work: "传感交互装置《设计你的未来》", category: "美术馆展览" },
    { year: "2022–2025", event: "今日美术馆红树林 AI 艺术展等国内外新媒体展映", work: "实验摄影与动态影像系列", category: "当代艺术展" },
  ],
  legacyCommissions: [
    { year: "2025", client: "中国科学技术馆", project: "创客营「AI 赋能未来」音乐会实时音画可视化", note: "新媒体视觉与技术美术负责人" },
    { year: "2025", client: "上海嘉定文旅", project: "《嘉定奇旅》三维相机与 ComfyUI 多通道风格转绘影像", note: "AI 工作流与视觉合成" },
    { year: "2025", client: "快手磁力引擎", project: "年度宣传实验影像 AI 生成视觉管线", note: "独立制作与终版质检" },
    { year: "2025", client: "天津市科技美术设计大赛", project: "开幕式裸眼 3D 视觉工程", note: "三维空间构图与大屏验收" },
    { year: "2024", client: "中国日报社", project: "《马远的意境诗篇》南宋水墨定制模型与受控生成影像", note: "定制模型训练与三维受控管线" },
    { year: "2024", client: "天津美术学院毕业季", project: "《生如夏花》Blender 建模与多艺术流派受控渲染宣传片", note: "三维建模与受控渲染" },
  ],
};
