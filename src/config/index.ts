import type {
  Identity,
  HomePageContent,
  NowPageContent,
} from "../types/config";

import { sourceLinks } from "./source";

export const identity: Identity = {
  name: "Yinxin Huang",
  portrait: {
    url: "/img/profile-main.jpg",
    alt: "Portrait of Yinxin Huang",
  },
};

export const openGraphImage = identity.portrait.url;
export const siteUpdated = "2026-12-10";
const siteUrl = "https://yinxin-create.github.io/yinxin-huang-data-portfolio";
const siteDomain = "yinxin-create.github.io";

export const homePageContent: HomePageContent = {
  seo: {
    title: "Yinxin Huang | Environmental Risks and Population Health",
    description:
      "Yinxin Huang's research portfolio on environmental exposures and population health, with case studies on heat, air pollution, dengue, and water and sanitation.",
    image: openGraphImage,
    domain: siteDomain,
    url: `${siteUrl}/`,
  },
  role: "Environmental Epidemiology · Humanitarian Health",
  description:
    "I study how heat, air pollution, and living conditions relate to health, with an interest in communities affected by conflict or displacement.",
  background:
    "I study Global Humanitarian Studies (BSc) at University College London. My research includes development aid and mortality, and food provision by community kitchens in Sudan.",
};

export const nowPageContent: NowPageContent = {
  seo: {
    title: "Now | Yinxin Huang",
    description: "Current focus for the portfolio.",
    image: openGraphImage,
    domain: siteDomain,
    url: `${siteUrl}/now`,
  },
  title: "Now",
  subtitle: "Portfolio build in progress.",
  sourceLinks,
};

export * from "./music";
export * from "./social";
export * from "./featured";
export * from "./source";
export * from "./analytics";
export * from "./github";
