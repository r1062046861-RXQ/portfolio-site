export type VolumeId =
  | "experimental"
  | "cinema"
  | "spatial"
  | "games"
  | "commercial";

export interface VolumeMeta {
  id: VolumeId;
  roman: string;
  code: string;
  title: string;
  enTitle: string;
  shortLabel: string;
  tagline: string;
  description: string;
  featuredLine: string;
}

export interface WorkGalleryPlate {
  src: string;
  caption: string;
}

export interface WorkSpecItem {
  label: string;
  value: string;
}

export interface WorkEntry {
  index: string;
  slug: string;
  volume: VolumeId;
  title: string;
  enTitle: string;
  subtitle: string;
  sealChar: string;
  date: string;
  role: string;
  medium: string;
  badge: string;
  awardFlag?: boolean;
  highlights: [string, string] | [string, string, string];
  summary: string;
  concept: string;
  pipeline: string;
  specs: WorkSpecItem[];
  media: {
    hero: string;
    stamp: string;
    secondary: string;
    secondaryCaption: string;
    gif?: string;
    gifAspect?: "landscape" | "portrait" | "square";
    gallery: WorkGalleryPlate[];
  };
}

export interface ChronologySiteConfig {
  archiveCode: string;
  span: string;
  artistName: string;
  enName: string;
  identityLine: string;
  portrait: string;
  bio: string;
  statement: string;
  honorsBanner: string[];
  email: string;
  wechat: string;
  website: string;
  directions: Array<{
    code: string;
    title: string;
    enTitle: string;
    detail: string;
  }>;
  education: Array<{
    period: string;
    institution: string;
    role: string;
    detail: string;
  }>;
  teaching: Array<{
    period: string;
    institution: string;
    role: string;
    detail: string;
  }>;
  papers: Array<{
    no: string;
    year: string;
    citation: string;
  }>;
  legacyHonors: Array<{
    year: string;
    event: string;
    work: string;
    category: string;
  }>;
  legacyCommissions: Array<{
    year: string;
    client: string;
    project: string;
    note: string;
  }>;
}
