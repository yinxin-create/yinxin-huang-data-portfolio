export type SocialLink = {
  title: string;
  url: string;
  icon: string;
  external?: boolean;
};

export type SourceLink = {
  title: string;
  url: string;
  icon: string;
  external?: boolean;
};

export type Identity = {
  name: string;
  portrait: { url: string; alt: string };
};

export type SEOInfo = {
  title: string;
  description: string;
  image: string;
  domain: string;
  url: string;
};

export type HomePageContent = {
  seo: SEOInfo;
  role: string;
  education: { program: string; institution: string; status: string };
  researchInterests: string[];
  researchExperience: string[];
};

export type ResumeItem = {
  title: string;
  company: {
    name: string;
    image: string;
    url: string;
  };
  date: string;
};

export type MusicPlaylist = {
  title: string;
  url: string;
};

export type NowPageContent = {
  seo: SEOInfo;
  subtitle: string;
  title: string;
  sourceLinks: SocialLink[];
};

export type Project = {
  title: string;
  description: string;
  image: string;
  year: string;
  url: string;
};

export type ProjectPageContent = {
  seo: SEOInfo;
  subtitle: string;
  projects: Project[];
};
