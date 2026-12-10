import chicago from "../../public/data/chicago/summary.json";
import worldBank from "../../public/data/world-bank-analysis.json";
import { healthStudies } from "./environment-health";

interface Resource {
  title: string;
  url: string;
}

interface ProjectFigure {
  url: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  figures: ProjectFigure[];
  dataset: string;
  question: string;
  methods: string;
  result: string;
  contribution: string;
  limits: string;
  sources: (Resource & { dataUrl?: string })[];
  code: Resource & { download?: boolean };
  downloads: Resource[];
  lastUpdated?: string;
  highlights?: string[];
}

const chicagoHeat = chicago.estimates[0];
const relativeIncrease = (rr: number) => ((rr - 1) * 100).toFixed(1);
const chicagoDays = chicago.calendar_days.toLocaleString("en-US");
const chicagoModelDays = chicago.model_days.toLocaleString("en-US");

export const chicagoProject: PortfolioProject = {
  id: "chicago-mortality",
  title: "Chicago Heat, Air Pollution, and Mortality",
  figures: [
    {
      url: "/data/chicago/heat-curve.svg",
      width: 475,
      height: 292,
      alt: "The risk curve for non-accidental deaths rises above the 22 °C reference at warmer temperatures. Dots mark 22 and 28 °C.",
      caption:
        "Cumulative risk for non-accidental deaths across lags 0–7 days. Shading shows the pointwise 95% confidence interval.",
    },
    {
      url: "/data/chicago/relative-risks.svg",
      width: 475,
      height: 414,
      alt: "Nine relative risks for heat, PM₁₀, and ozone by cause of death. All PM₁₀ intervals cross 1.",
      caption:
        "Heat compares 28 °C with 22 °C across lags 0–7. PM₁₀ and ozone compare 10 µg/m³ and 10 ppb increases, respectively, in their three-day averages. The horizontal scales differ by exposure.",
    },
  ],
  dataset: "NMMAPS · Chicago · 1987–2000",
  question:
    "How were heat and short-term air pollution associated with daily mortality?",
  methods: `I used ${chicagoDays} daily records from chicagoNMMAPS. Each quasi-Poisson time-series model included ${chicagoModelDays} complete records. A distributed lag nonlinear model estimated the association with heat over lags 0–7 days.`,
  result: `At 28 °C versus 22 °C, estimated non-accidental mortality was ${relativeIncrease(chicagoHeat.rr)}% higher across lags 0–7 days (95% CI ${relativeIncrease(chicagoHeat.lower)}% to ${relativeIncrease(chicagoHeat.upper)}%). Ozone estimates were above 1 with intervals excluding 1 for non-accidental and cardiovascular deaths. All three PM₁₀ intervals included 1.`,
  contribution:
    "Constructed daily lags, fitted models for three causes of death, and visualised relative risks.",
  limits:
    "Citywide pollution measurements approximate individual exposure, and unmeasured time-varying factors may affect the estimates. The models describe associations in Chicago in 1987–2000 and cannot establish causal effects.",
  sources: [
    {
      title: "chicagoNMMAPS documentation",
      url: "https://search.r-project.org/CRAN/refmans/dlnm/html/chicagoNMMAPS.html",
    },
    {
      title: "NMMAPS report on pollutant scales",
      url: "https://www.cabq.gov/airquality/documents/pdf/samet2.pdf#page=57",
    },
  ],
  code: { title: "R script", url: "/data/chicago/analysis.R", download: true },
  downloads: [
    { title: "Estimates CSV", url: "/data/chicago/estimates.csv" },
    { title: "R session information", url: "/data/chicago/session-info.txt" },
  ],
};

const healthAssets = "/data/environment-health";
export const environmentalProjects: PortfolioProject[] = [
  chicagoProject,
  ...healthStudies.map((study) => ({
    id: study.slug,
    title: study.title,
    figures: study.figures.map(
      ({ file, title, alt, caption, width, height }) => ({
        url: `${healthAssets}/${file}`,
        alt,
        caption: `${title}. ${caption}`,
        width,
        height,
      }),
    ),
    dataset: study.dataset,
    question: study.question,
    methods: study.methods,
    result: study.findings,
    contribution: study.contribution,
    limits: study.limits,
    sources: study.sources,
    code: {
      title: "R script",
      url: `${healthAssets}/analysis.R`,
      download: true,
    },
    downloads: study.downloads.map(({ title, url }) => ({
      title,
      url: `${healthAssets}/${url}`,
    })),
  })),
];

const indicators = {
  GDP: ["NY.GDP.MKTP.CD", "GDP (current US$)"],
  GDPPerCapita: ["NY.GDP.PCAP.CD", "GDP per capita (current US$)"],
  population: ["SP.POP.TOTL", "Population"],
  internet: ["IT.NET.USER.ZS", "Internet use"],
  lifeExpectancy: ["SP.DYN.LE00.IN", "Life expectancy"],
  healthSpending: ["SH.XPD.CHEX.PC.CD", "Health spending per capita"],
  urbanisation: ["SP.URB.TOTL.IN.ZS", "Urban population share"],
};

const countryCodes = Object.keys(worldBank.countries).join(";");
const analysisCode = {
  title: "Python script",
  url: "https://github.com/yinxin-create/yinxin-huang-data-portfolio/blob/092cc434c6fb06b3477a094ecf2ef28281b51636/scripts/build-world-bank-analysis.py",
};

const worldBankDetails = {
  "gdp-scale-growth": {
    indicators: [indicators.GDP],
    method:
      "Indexed GDP, compound annual growth, year-over-year volatility, and change from 2019.",
    result:
      "China had the highest nominal GDP CAGR in the sample (12.5%). India had the largest increase from the 2019 baseline (28.3%).",
    contribution:
      "Built the country-year panel and compared indexed GDP, growth, volatility, and post-2019 changes.",
    limits:
      "GDP is expressed in current US dollars. Changes reflect prices and exchange rates as well as changes in output.",
    alt: "Four charts compare indexed GDP, GDP totals, growth versus volatility, and change from 2019.",
    width: 954,
    height: 643,
  },
  "internet-health-development": {
    indicators: [
      indicators.internet,
      indicators.lifeExpectancy,
      indicators.healthSpending,
      indicators.urbanisation,
    ],
    method:
      "Latest-available comparisons, z-score profiles, and pooled indicator correlations.",
    result:
      "Internet use and life expectancy had a pooled country-year correlation of 0.71.",
    contribution:
      "Joined four indicators, computed correlations and standardised scores, and designed the comparison charts.",
    limits:
      "The pooled correlation is descriptive. Trends over time and differences between countries can both influence it. Latest observations can come from different years.",
    alt: "Charts show internet adoption over time, internet use versus life expectancy, and two indicator heatmaps.",
    width: 944,
    height: 711,
  },
  "gdp-per-capita-context": {
    indicators: [
      indicators.GDPPerCapita,
      indicators.population,
      indicators.GDP,
      indicators.urbanisation,
      indicators.lifeExpectancy,
      indicators.internet,
    ],
    method:
      "Per-capita rankings, population and urbanisation comparisons, and a rank-based composite score.",
    result:
      "The United States led the sample in GDP per capita ($81,032). China had the largest population (about 1.41 billion) and lower output per person.",
    contribution:
      "Compared total and per-person output and built a rank-based score from three indicators.",
    limits:
      "GDP per person is in current US dollars. The composite ranking depends on the selected indicators and weights.",
    alt: "Four charts compare population and per-person output, urbanisation, and a rank-based context score.",
    width: 985,
    height: 643,
  },
};

export const worldBankProjects: PortfolioProject[] = worldBank.projects.map(
  (study) => {
    const details = worldBankDetails[study.id as keyof typeof worldBankDetails];
    return {
      id: study.id,
      title: study.title,
      figures: [
        {
          url: study.chart,
          alt: details.alt,
          width: details.width,
          height: details.height,
        },
      ],
      dataset: `World Development Indicators · ${worldBank.dateRange.replace("-", "–")}`,
      question: study.question,
      methods: details.method,
      result: details.result,
      contribution: details.contribution,
      code: analysisCode,
      downloads: [
        {
          title: "Published results JSON",
          url: "/data/world-bank-analysis.json",
        },
      ],
      lastUpdated: worldBank.generatedAt.slice(0, 10),
      highlights: study.highlights,
      limits: details.limits,
      sources: details.indicators.map(([code, name]) => ({
        title: name,
        url: `https://api.worldbank.org/v2/indicator/${code}?source=2&format=json`,
        dataUrl: `https://api.worldbank.org/v2/country/${countryCodes}/indicator/${code}?format=json&date=${worldBank.dateRange.replace("-", ":")}&per_page=20000`,
      })),
    };
  },
);
