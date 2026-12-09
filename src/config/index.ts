import type {
  NavBarLink,
  Identity,
  AboutPageContent,
  FeaturedPageContent,
  HomePageContent,
  NowPageContent,
} from "../types/config";

import { socialLinks, homeSocialLinks } from "./social";
import { sourceLinks } from "./source";

export const identity: Identity = {
  name: "Yinxin Huang",
  logo: "/img/profile-main.jpg",
  email: "",
};

export const openGraphImage: string = "/img/profile-about.jpg";
const siteUrl = "https://yinxin-create.github.io/yinxin-huang-data-portfolio";
const siteDomain = "yinxin-create.github.io";

export const navBarLinks: NavBarLink[] = [
  {
    title: "Home",
    url: "/",
  },
  {
    title: "Projects",
    url: "/featured",
  },
  {
    title: "About",
    url: "/about",
  },
];

export const homePageContent: HomePageContent = {
  seo: {
    title: "Yinxin Huang | Environmental Risks and Population Health",
    description:
      "Yinxin Huang's portfolio in environmental epidemiology and global health, featuring a Chicago mortality analysis in R and cross-country comparisons using World Bank data.",
    image: openGraphImage,
    domain: siteDomain,
    url: siteUrl,
  },
  role: "Environmental Epidemiology · Global & Humanitarian Health",
  company: "Python, pandas, seaborn, matplotlib",
  description:
    "I use public data to examine how environmental exposures relate to population health. My projects include an R analysis of heat, air pollution, and mortality in Chicago and cross-country comparisons of health and development indicators. I’m interested in applying these methods to understand environmental health risks in communities affected by humanitarian crises.",
  socialLinks,
  homeSocialLinks,
  links: [
    {
      title: "Projects",
      url: "/featured",
      icon: "mdi:chart-box-outline",
    },
  ],
};

export const aboutPageContent: AboutPageContent = {
  seo: {
    title: "About | Yinxin Huang",
    description:
      "About Yinxin Huang's interest in data analysis, public datasets, Python, and visualization.",
    image: openGraphImage,
    domain: siteDomain,
    url: `${siteUrl}/about`,
  },
  subtitle: "Curious about data, careful with comparisons.",
  about: {
    description:
      "A concise profile centered on data curiosity, public datasets, analytical thinking, and clear communication.",
    image_l: {
      url: "/img/profile-about.jpg",
      alt: "Profile photo",
    },
    image_r: {
      url: "/img/profile-main.jpg",
      alt: "Profile portrait",
    },
  },
  work: {
    description: "",
    items: [],
  },
  connect: {
    description: "",
    links: [],
  },
};

export const featuredPageContent: FeaturedPageContent = {
  seo: {
    title: "Projects | Yinxin Huang",
    description:
      "World Bank case studies in Python and a Chicago heat, air pollution, and mortality case study in R.",
    image: openGraphImage,
    domain: siteDomain,
    url: `${siteUrl}/featured`,
  },
  subtitle: "Public data case studies in Python and R.",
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
