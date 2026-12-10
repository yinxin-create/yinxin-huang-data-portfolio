import dengueResults from "../../public/data/environment-health/dengue.json";
import nhanesResults from "../../public/data/environment-health/nhanes.json";
import pmResults from "../../public/data/environment-health/us-pm25.json";

interface Figure {
  title: string;
  file: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

interface Resource {
  title: string;
  url: string;
}

export interface HealthStudy {
  slug: string;
  title: string;
  dataset: string;
  question: string;
  methods: string;
  findings: string;
  contribution: string;
  limits: string;
  figures: Figure[];
  sources: Resource[];
  downloads: Resource[];
}

const formatCount = (value: number) => value.toLocaleString("en-US");
const lead = nhanesResults.estimates[0];
const [circulatory, respiratory] = pmResults.estimates;
const interval = (result: { lower: number; upper: number }, digits: number) =>
  `${result.lower.toFixed(digits)} to ${result.upper.toFixed(digits)}`;

export const healthStudies: HealthStudy[] = [
  {
    slug: "sao-paulo-dengue",
    title: "Weather and Reported Dengue in São Paulo",
    dataset: "InfoDengue · Brazil · 2016–2025",
    question: "How did weekly temperature and humidity relate to reported dengue in São Paulo?",
    contribution: "Prepared the weekly dataset, checked nowcasts against reported counts, and plotted the comparisons.",
    methods:
      `The InfoDengue export contains ${formatCount(dengueResults.weeks)} citywide epidemiological weeks. The time series uses reported cases. The weather comparison uses ${formatCount(dengueResults.weather_weeks)} complete weeks and removes calendar-month and calendar-year averages from both weather and the log of reported cases per 100,000 residents.`,
    findings:
      `The largest count was ${formatCount(dengueResults.peak_cases)} in the week starting ${dengueResults.peak_week}. After accounting for average differences by month and year, the same-week correlations were ${dengueResults.residual_correlation[0].toFixed(2)} for temperature and ${dengueResults.residual_correlation[1].toFixed(2)} for relative humidity. Both correlations were small.`,
    limits:
      `The weather comparisons describe past same-week associations. Reporting practices, autocorrelation, and delayed effects can influence the pattern. The download retains both the reported and nowcast fields. These differed in ${formatCount(dengueResults.differing_nowcasts)} of the selected weeks in this export.`,
    figures: [
      {
        title: "Weekly reported cases",
        file: "dengue-weeks.svg",
        width: 547,
        height: 277,
        alt: "Weekly reported dengue cases in São Paulo on a logarithmic axis, with the largest peak in 2024.",
        caption: "Equal steps on the vertical axis represent a tenfold change in the number of cases.",
      },
      {
        title: "Weather and dengue after accounting for month and year",
        file: "dengue-weather.svg",
        width: 547,
        height: 310,
        alt: "Two scatterplots show a small upward trend for temperature and a near-flat trend for relative humidity.",
        caption: "Each point is one week. The fitted lines summarize two separate descriptive comparisons.",
      },
    ],
    sources: [{ title: "InfoDengue API and data dictionary", url: "https://info.dengue.mat.br/services/api" }],
    downloads: [{ title: "Weekly analysis data", url: "dengue-weekly.csv" }],
  },
  {
    slug: "nhanes-blood-metals",
    title: "Blood Metals and Measured Blood Pressure",
    dataset: "NHANES · United States · 2021–2023",
    question: "How were blood lead, cadmium, and mercury associated with adult blood pressure?",
    contribution: "Linked NHANES files, defined the survey design, and estimated associations by metal and outcome.",
    methods:
      `Linked lab, examination, demographics, and body-measure files by respondent ID. The analysis includes ${formatCount(nhanesResults.analyzed_adults)} adults aged 20 or older with at least two readings for each blood-pressure measure and complete model variables. Two weighted regressions include the three log₂ metal concentrations together and account for age, sex, and body mass index. Standard errors use the survey strata, clusters, and phlebotomy weights.`,
    findings:
      `A doubling of blood lead was associated with a ${lead.estimate.toFixed(2)} mm Hg higher systolic pressure (95% CI ${interval(lead, 2)}). Lead and cadmium estimates were above zero for both outcomes. Both total-mercury confidence intervals included zero.`,
    limits:
      "NHANES is cross-sectional. Smoking, medication use, diet, and other factors may affect the estimates. The analysis uses complete records and reports population-level associations.",
    figures: [{
      title: "Estimated blood-pressure differences per doubling of exposure",
      file: "nhanes-metals.svg",
      width: 547,
      height: 374,
      alt: "Six adjusted blood-pressure estimates. Lead and cadmium intervals are above zero and the mercury intervals cross zero.",
      caption: "Points show adjusted differences in mm Hg. Horizontal lines show design-based 95% confidence intervals.",
    }],
    sources: [
      { title: "NHANES 2021–2023 data", url: "https://wwwn.cdc.gov/nchs/nhanes/search/datapage.aspx?Cycle=2021-2023" },
      { title: "Blood metals codebook and weights", url: "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2021/DataFiles/PBCD_L.htm" },
    ],
    downloads: [{ title: "Model estimates", url: "nhanes-estimates.csv" }],
  },
  {
    slug: "california-pm25-mortality",
    title: "Fine Particles and Cause-Specific Mortality in Southern California",
    dataset: "EPA AirData + CDC WONDER · 2022–2024",
    question: "How did monthly PM₂.₅ relate to circulatory and respiratory deaths in five Southern California counties?",
    contribution: "Filtered daily measurements, matched exposure and mortality by county-month, and fitted the models.",
    methods:
      `Quality-filtered PM₂.₅ readings were averaged from station-day to county-day to county-month. The sample covers Los Angeles, Orange, Riverside, San Bernardino, and San Diego counties. Requiring at least 20 days of monitoring yielded ${formatCount(pmResults.matched_rows)} matched county-month records across two cause-of-death groups. Quasi-Poisson regressions account for county-by-year differences, calendar month, and the number of days in each month.`,
    findings:
      `Per 5 µg/m³ higher monthly PM₂.₅, the estimated monthly death-count ratio was ${circulatory.estimate.toFixed(3)} for circulatory disease (95% CI ${interval(circulatory, 3)}) and ${respiratory.estimate.toFixed(3)} for respiratory disease (95% CI ${interval(respiratory, 3)}). The respiratory estimate is an inverse association within this model.`,
    limits:
      `County monitors approximate community exposure. Weather, infection waves, the timing of exposure, and serial dependence can influence the observed pattern. Estimating a causal effect would require a design that addresses those factors. CDC suppresses small counts, and all ${formatCount(pmResults.available_death_rows)} selected records had publishable counts.`,
    figures: [{
      title: "Adjusted county-month death-count ratios",
      file: "us-pm25-mortality.svg",
      width: 547,
      height: 259,
      alt: "The circulatory estimate is close to 1 with an interval crossing 1. The respiratory estimate is below 1.",
      caption: "The comparison is a 5 µg/m³ higher monthly mean PM₂.₅. Lines indicate model-based 95% confidence intervals.",
    }],
    sources: [
      { title: "EPA AirData daily PM₂.₅ files", url: "https://aqs.epa.gov/aqsweb/airdata/download_files.html" },
      { title: "CDC WONDER Underlying Cause of Death", url: "https://wonder.cdc.gov/ucd-icd10-expanded.html" },
    ],
    downloads: [
      { title: "Matched county-month data", url: "us-pm25-matched.csv" },
      { title: "Model estimates", url: "us-pm25-estimates.csv" },
    ],
  },
  {
    slug: "bangladesh-wash-diarrhea",
    title: "Water, Sanitation, and Childhood Diarrhea in Bangladesh",
    dataset: "Bangladesh DHS · 2022",
    question: "How did reported diarrhea prevalence in children under five vary by household water source and toilet type?",
    contribution: "Transcribed and replotted the survey table, marking estimates based on small samples.",
    methods:
      "Replotted the weighted prevalence and denominators published in Bangladesh DHS 2022 Table 10.7. Diarrhea refers to the two weeks before the interview. Parentheses and hollow points mark the table’s estimates based on 25–49 unweighted observations.",
    findings:
      "Reported prevalence was 4.6% in households with improved sanitation and 5.6% in households with unimproved facilities. The nationwide estimate was 4.8%. The water-source comparison is difficult to interpret because the unimproved and surface-water groups were small.",
    limits:
      "The comparisons are descriptive and unadjusted. Published subgroup estimates cannot separate sanitation from other household characteristics. A child-level adjusted analysis requires approved access to the survey microdata.",
    figures: [{
      title: "Two-week prevalence by household water source and toilet type",
      file: "dhs-wash.svg",
      width: 547,
      height: 378,
      alt: "Weighted prevalence by water source and toilet type. Small-sample estimates are marked separately.",
      caption: "The dashed line marks the 4.8% overall prevalence. Numbers beside category labels are weighted child counts.",
    }],
    sources: [
      { title: "Bangladesh DHS 2022, Table 10.7", url: "https://www.dhsprogram.com/pubs/pdf/FR386/FR386.pdf#page=217" },
      { title: "Survey microdata access", url: "https://microdata.worldbank.org/catalog/6290/get-microdata" },
    ],
    downloads: [{ title: "Published subgroup estimates", url: "dhs-tabulations.csv" }],
  },
  {
    slug: "china-pm25-exposure",
    title: "Mapping Annual PM₂.₅ Across China",
    dataset: "ChinaHighPM₂.₅ (CHAP) · 2022 and 2025",
    question: "Where did the 2022 and 2025 annual maps show higher PM₂.₅ concentrations?",
    contribution: "Processed the source grids and prepared comparable maps with a common concentration scale.",
    methods:
      "Read the annual Version 4 NetCDF grids in R. The maps use the same concentration scale for both years. Each display cell averages valid concentrations over a 16 × 16 block of the 1 km source grid, equivalent to about 0.16° on the map.",
    findings:
      "The annual maps show strong spatial variation. Higher concentrations are visible in the Tarim Basin and parts of the North China Plain in both years. The shared scale keeps the color for a given concentration consistent across years.",
    limits:
      "The maps describe ambient concentrations by grid cell. Estimating population-weighted exposure would require residential population data. Estimating a health association would also require compatible health outcome data.",
    figures: [{
      title: "Annual PM₂.₅ concentration, 2022 and 2025",
      file: "chap-pm25.svg",
      width: 677,
      height: 331,
      alt: "Maps of China for 2022 and 2025. A common scale highlights higher annual fine-particle concentrations in parts of northern and eastern China.",
      caption: "Colors use a shared scale in µg/m³. Empty areas are outside the valid source grid.",
    }],
    sources: [
      { title: "ChinaHighPM₂.₅ Version 4, Jing Wei, Zhanqing Li, and Tong Zhu", url: "https://zenodo.org/records/21770406" },
      { title: "CHAP methods paper (Wei et al., 2021)", url: "https://doi.org/10.1016/j.rse.2020.112136" },
      { title: "Source data license (CC BY 4.0)", url: "https://creativecommons.org/licenses/by/4.0/" },
    ],
    downloads: [{ title: "Mapped display grid (CSV.GZ)", url: "chap-display-grid.csv.gz" }],
  },
];
