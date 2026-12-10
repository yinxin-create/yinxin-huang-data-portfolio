# Yinxin Huang Data Portfolio

Research portfolio for Yinxin Huang in environmental epidemiology and humanitarian health. The environmental health studies use R, and the cross-country development analyses use Python.

## Portfolio Case Studies

The project section currently includes three World Bank analyses:

1. GDP Growth Quality and Resilience
2. Digital Development and Human Outcomes
3. Prosperity Context Beyond Headline GDP

Chart assets are stored in `public/media/`, and the published summary results are in `public/data/world-bank-analysis.json`. Each World Bank card lists indicator metadata and the API requests used by `scripts/build-world-bank-analysis.py`. The live API may include revisions since the published results were generated.

The Chicago case study uses [`dlnm::chicagoNMMAPS`](https://search.r-project.org/CRAN/refmans/dlnm/html/chicagoNMMAPS.html). Its charts, model estimates, and R session information are committed under `public/data/chicago/` so that the site build can use them directly. To regenerate them from the repository root, install the R packages `dlnm`, `ggplot2`, `svglite`, and `jsonlite`, then run:

```bash
Rscript public/data/chicago/analysis.R
```

Five additional environmental health case studies appear under Projects. Their figures and analysis outputs are in `public/data/environment-health/`. Run the R script with a directory containing the input files below. It uses `ggplot2`, `svglite`, `jsonlite`, `haven`, `survey`, and `terra`.

```bash
Rscript public/data/environment-health/analysis.R /path/to/source-data
```

| Case | Inputs |
| --- | --- |
| São Paulo dengue | Download `format=csv` from the [InfoDengue API](https://info.dengue.mat.br/api/alertcity?disease=dengue&geocode=3550308&format=csv&ew_start=1&ew_end=53&ey_start=2016&ey_end=2025) as `infodengue-sp.csv`. |
| NHANES | Download `DEMO_L.xpt`, `BPXO_L.xpt`, `PBCD_L.xpt`, and `BMX_L.xpt` from [NHANES 2021–2023](https://wwwn.cdc.gov/nchs/nhanes/search/datapage.aspx?Cycle=2021-2023). |
| Southern California PM₂.₅ | Save 2022, 2023, and 2024 [EPA 88101 daily archives](https://aqs.epa.gov/aqsweb/airdata/download_files.html) as `epa-2022.zip`, `epa-2023.zip`, and `epa-2024.zip`. Export [CDC WONDER](https://wonder.cdc.gov/ucd-icd10-expanded.html) as `wonder-ca.csv`, grouped by County, Year, Month and ICD Chapter. Include counties 06037, 06059, 06065, 06071, and 06073, years 2022–2024 and codes I00–I99 and J00–J98. |
| Bangladesh DHS | Public [Table 10.7](https://www.dhsprogram.com/pubs/pdf/FR386/FR386.pdf#page=217) is transcribed in the script. No survey microdata are included. |
| CHAP | Save the [annual Version 4 files](https://zenodo.org/records/21770406) `CHAP_PM2.5_Y1K_2022_V4.nc` and `CHAP_PM2.5_Y1K_2025_V4.nc` as `chap-2022.nc` and `chap-2025.nc`. The display grid is derived from those files, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and credited to Jing Wei, Zhanqing Li, and Tong Zhu. |

## Local Development

```bash
npm install
npm run build:analysis
npm run dev
```

The local preview runs at `http://localhost:4321`.

## Build

```bash
npm run build
```

## Data Source

The analysis uses [World Bank Open Data](https://data.worldbank.org/). The dataset is public; the portfolio questions, chart design, written summaries, and page packaging are customized for Yinxin Huang.
