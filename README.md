# Yinxin Huang Data Portfolio

Personal portfolio site for Yinxin Huang, with World Bank data analyses in Python and a Chicago time-series analysis in R.

## What This Site Shows

- API-based data collection from World Bank Open Data
- Python analysis with pandas, seaborn, and matplotlib
- Country-year cleaning, derived metrics, correlations, volatility, and composite scores
- Multi-panel dashboard-style visual storytelling
- Case study writing for non-technical readers
- Personal profile pages with Yinxin's own photos

## Portfolio Case Studies

The project section currently includes three World Bank analyses:

1. GDP Growth Quality and Resilience
2. Digital Development and Human Outcomes
3. Prosperity Context Beyond Headline GDP

Chart assets are stored in `public/media/`, and the supporting analysis data is stored in `public/data/world-bank-analysis.json`.

The Chicago case study uses [`dlnm::chicagoNMMAPS`](https://cran.r-project.org/web/packages/dlnm/refman/dlnm.html#chicagoNMMAPS). Its charts and model estimates are committed under `public/data/chicago/` so that the site build can use them directly. To regenerate them from the repository root, install the R packages `dlnm`, `ggplot2`, `svglite`, and `jsonlite`, then run:

```bash
Rscript public/data/chicago/analysis.R
```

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
