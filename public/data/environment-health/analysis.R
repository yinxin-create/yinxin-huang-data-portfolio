# From the repository root:
# Rscript public/data/environment-health/analysis.R /path/to/source-data [case]
args <- commandArgs(trailingOnly = TRUE)
stopifnot(length(args) %in% 1:2)
input <- args[1]
output <- "public/data/environment-health"
suppressPackageStartupMessages(library(ggplot2))

ink <- "#CBD1DD"
cyan <- "#15F5D6"
pink <- "#F17AF2"
background <- "#040718"
grid <- "#0F3751"
chart_theme <- theme_minimal(base_size = 13) +
  theme(
    text = element_text(colour = ink),
    axis.text = element_text(colour = ink, size = 11),
    axis.title = element_text(colour = ink, face = "bold"),
    panel.grid.minor = element_blank(),
    panel.grid.major = element_line(colour = grid),
    panel.spacing = unit(0.8, "lines"),
    strip.text = element_text(colour = pink, face = "bold"),
    strip.background = element_rect(fill = grid, colour = NA),
    legend.text = element_text(colour = ink),
    legend.title = element_text(colour = ink),
    legend.position = "bottom",
    plot.background = element_rect(fill = background, colour = NA),
    plot.margin = margin(10, 16, 8, 10)
  )

save_plot <- function(plot, name, width = 7.6, height = 4.5) {
  ggsave(file.path(output, paste0(name, ".svg")), plot + chart_theme,
         device = svglite::svglite, width = width, height = height, units = "in")
}

save_data <- function(data, name) {
  write.csv(data, file.path(output, paste0(name, ".csv")), row.names = FALSE, na = "")
}

save_summary <- function(summary, name) {
  jsonlite::write_json(summary, file.path(output, paste0(name, ".json")),
                       pretty = TRUE, auto_unbox = TRUE, digits = 7)
}

plot_estimates <- function(data, x_title, reference) {
  ggplot(data, aes(estimate, exposure)) +
    geom_vline(xintercept = reference, linetype = "dashed", colour = ink) +
    geom_segment(aes(x = lower, xend = upper, yend = exposure),
                 colour = cyan, linewidth = 0.85) +
    geom_point(colour = cyan, size = 2.8) +
    labs(x = x_title, y = NULL)
}

dengue <- function() {
  raw <- read.csv(file.path(input, "infodengue-sp.csv"))
  d <- data.frame(
    week_of = as.Date(raw$data_iniSE), reported_cases = raw$casos,
    nowcast_cases = raw$casos_est, mean_temp_c = raw$tempmed,
    mean_relative_humidity_pct = raw$umidmed, population = raw$pop
  )
  d <- d[d$week_of >= "2016-01-01" & d$week_of < "2026-01-01", ]
  d <- d[order(d$week_of), ]
  stopifnot(nrow(d) == 522, all(diff(d$week_of) == 7),
            all(d$reported_cases > 0), length(unique(raw$Localidade_id)) == 1)

  case_plot <- ggplot(d, aes(week_of, reported_cases)) +
    geom_line(colour = cyan, linewidth = 0.55) +
    scale_x_date(breaks = as.Date(paste0(seq(2016, 2024, 2), "-01-01")), date_labels = "%Y") +
    scale_y_log10(breaks = c(100, 1000, 10000, 100000),
                  labels = c("100", "1,000", "10,000", "100,000")) +
    labs(x = "Epidemiological week, São Paulo", y = "Reported cases (log scale)")
  save_plot(case_plot, "dengue-weeks", height = 3.85)

  usable <- d[complete.cases(d), ]
  usable$month <- format(usable$week_of, "%m")
  usable$year <- format(usable$week_of, "%Y")
  usable$rate <- log(usable$reported_cases / usable$population * 100000)
  # Remove average calendar month and year differences from each series.
  weather_terms <- c("mean_temp_c", "mean_relative_humidity_pct")
  weather_labels <- c("Temperature (°C)", "Relative humidity (% points)")
  rate_residual <- residuals(lm(rate ~ month + year, data = usable))
  plots <- lapply(seq_along(weather_terms), function(i) {
    weather <- residuals(lm(reformulate(c("month", "year"), weather_terms[i]), data = usable))
    data.frame(
      week_of = usable$week_of, weather = weather, rate = rate_residual,
      exposure = weather_labels[i]
    )
  })
  residuals_data <- do.call(rbind, plots)
  residuals_data$exposure <- factor(residuals_data$exposure, levels = weather_labels)
  weather_plot <- ggplot(residuals_data, aes(weather, rate)) +
    geom_point(colour = ink, alpha = 0.36, size = 1.15) +
    geom_smooth(method = "lm", formula = y ~ x, se = FALSE,
                colour = cyan, linewidth = 0.9) +
    facet_wrap(vars(exposure), scales = "free_x") +
    labs(x = "Deviation after removing calendar month and year averages",
         y = "Adjusted log case rate")
  save_plot(weather_plot, "dengue-weather", height = 4.3)
  save_data(d, "dengue-weekly")
  save_summary(list(
    weeks = nrow(d), weather_weeks = nrow(usable),
    peak_cases = max(d$reported_cases), peak_week = as.character(d$week_of[which.max(d$reported_cases)]),
    differing_nowcasts = sum(d$reported_cases != d$nowcast_cases),
    residual_correlation = vapply(plots, function(set) cor(set$weather, set$rate), numeric(1))
  ), "dengue")
}

nhanes <- function() {
  files <- list(
    DEMO = c("SEQN", "RIDAGEYR", "RIAGENDR", "SDMVSTRA", "SDMVPSU"),
    BPXO = c("SEQN", paste0("BPXOSY", 1:3), paste0("BPXODI", 1:3)),
    PBCD = c("SEQN", "WTPH2YR", "LBXBPB", "LBXBCD", "LBXTHG"),
    BMX = c("SEQN", "BMXBMI")
  )
  parts <- lapply(names(files), function(file) {
    data <- haven::read_xpt(file.path(input, paste0(file, "_L.xpt")))
    stopifnot(!anyDuplicated(data$SEQN))
    as.data.frame(data[files[[file]]])
  })
  d <- Reduce(function(x, y) merge(x, y, by = "SEQN", all.x = TRUE), parts)
  d <- d[is.finite(d$WTPH2YR) & d$WTPH2YR > 0, ]
  bp <- function(prefix) {
    reads <- d[paste0(prefix, 1:3)]
    value <- rowMeans(reads, na.rm = TRUE)
    value[rowSums(!is.na(reads)) < 2] <- NA_real_
    value
  }
  d$systolic <- bp("BPXOSY")
  d$diastolic <- bp("BPXODI")
  d$lead <- log2(d$LBXBPB)
  d$cadmium <- log2(d$LBXBCD)
  d$mercury <- log2(d$LBXTHG)
  d$sex <- factor(d$RIAGENDR)
  metals <- c("lead", "cadmium", "mercury")
  metal_labels <- c("Lead", "Cadmium", "Total mercury")
  include <- d$RIDAGEYR >= 20 & complete.cases(d[c("systolic", "diastolic", "BMXBMI")]) &
    apply(is.finite(as.matrix(d[metals])), 1, all)
  design <- survey::svydesign(id = ~SDMVPSU, strata = ~SDMVSTRA, weights = ~WTPH2YR,
                              nest = TRUE, data = d)
  design <- subset(design, include)
  outcomes <- c(systolic = "Systolic pressure", diastolic = "Diastolic pressure")
  result <- do.call(rbind, lapply(names(outcomes), function(outcome) {
    formula <- reformulate(c(metals, "splines::ns(RIDAGEYR, df = 4)", "sex", "BMXBMI"),
                           outcome)
    model <- survey::svyglm(formula, design = design)
    bounds <- confint(model, parm = metals)
    data.frame(
      outcome = unname(outcomes[outcome]), exposure = metal_labels,
      estimate = unname(coef(model)[metals]), lower = bounds[, 1], upper = bounds[, 2],
      adults = sum(include), row.names = NULL
    )
  }))
  result$outcome <- factor(result$outcome, levels = unname(outcomes))
  result$exposure <- factor(result$exposure, levels = rev(metal_labels))
  stopifnot(nrow(result) == 6, all(is.finite(result$lower)))
  save_plot(
    plot_estimates(result, "Difference per doubling of blood metal (mm Hg)", 0) +
      facet_wrap(vars(outcome), ncol = 1),
    "nhanes-metals", height = 5.2
  )
  save_data(result, "nhanes-estimates")
  save_summary(list(
    blood_sample = nrow(d), eligible_adults_with_blood_weights = sum(d$RIDAGEYR >= 20),
    analyzed_adults = sum(include), strata = length(unique(design$variables$SDMVSTRA)),
    estimates = result
  ), "nhanes")
}

dhs <- function() {
  # Weighted estimates and rounded weighted denominators in BDHS Table 10.7 (FR386, p. 177).
  d <- data.frame(
    measure = rep(c("Drinking-water source", "Toilet facility"), each = 3),
    category = c("Improved", "Unimproved", "Surface water",
                 "Improved", "Unimproved", "Open defecation"),
    prevalence_pct = c(4.8, 0.0, 3.3, 4.6, 5.6, 0.0),
    weighted_children = c(8493, 27, 53, 6854, 1688, 32),
    flagged_small_sample = c(FALSE, TRUE, FALSE, FALSE, FALSE, TRUE)
  )
  d$display <- factor(
    paste(d$category, format(d$weighted_children, big.mark = ",", trim = TRUE), sep = " · "),
    levels = rev(paste(d$category, format(d$weighted_children, big.mark = ",", trim = TRUE), sep = " · "))
  )
  d$precision <- ifelse(d$flagged_small_sample, "Flagged by DHS", "Published estimate")
  plot <- ggplot(d, aes(prevalence_pct, display)) +
    geom_vline(xintercept = 4.8, colour = ink, linetype = "dashed", linewidth = 0.5) +
    geom_point(aes(shape = precision), size = 3.4, stroke = 1.1, colour = cyan) +
    geom_text(aes(label = ifelse(flagged_small_sample, "(0.0%)", sprintf("%.1f%%", prevalence_pct))),
              hjust = -0.3, colour = ink, size = 3.4) +
    scale_shape_manual(values = c("Flagged by DHS" = 1, "Published estimate" = 16)) +
    scale_x_continuous(limits = c(0, 7), breaks = seq(0, 6, by = 2)) +
    facet_wrap(vars(measure), scales = "free_y", ncol = 1) +
    labs(x = "Under-five diarrhea in preceding two weeks (%)", y = NULL, shape = NULL)
  save_plot(plot, "dhs-wash", height = 5.25)
  save_data(d[c("measure", "category", "prevalence_pct", "weighted_children",
                "flagged_small_sample")], "dhs-tabulations")
}

epa_pm25 <- function() {
  sites <- c("06037", "06059", "06065", "06071", "06073")
  years <- 2022:2024
  keep <- c("State Code", "County Code", "Site Num", "Sample Duration",
            "Pollutant Standard", "Date Local", "Event Type", "Observation Percent", "Arithmetic Mean")
  days <- do.call(rbind, lapply(years, function(year) {
    archive <- file.path(input, paste0("epa-", year, ".zip"))
    member <- grep("\\.csv$", unzip(archive, list = TRUE)$Name, value = TRUE)[1]
    header <- names(read.csv(unz(archive, member), nrows = 0, check.names = FALSE))
    types <- rep("NULL", length(header))
    types[match(keep, header)] <- c(rep("character", 7), rep("numeric", 2))
    data <- read.csv(unz(archive, member), colClasses = types, check.names = FALSE)
    names(data) <- make.names(names(data))
    data$county <- paste0(data$State.Code, data$County.Code)
    active <- data$county %in% sites & data$Pollutant.Standard == "PM25 24-hour 2012" &
      data$Sample.Duration %in% c("24 HOUR", "24-HR BLK AVG") &
      data$Event.Type %in% c("None", "Events Included") & data$Observation.Percent >= 75
    subset(data, active, c(county, Site.Num, Date.Local, Arithmetic.Mean))
  }))
  stopifnot(nrow(days) > 0)
  station_day <- aggregate(Arithmetic.Mean ~ county + Site.Num + Date.Local, days, mean)
  county_day <- aggregate(Arithmetic.Mean ~ county + Date.Local, station_day, mean)
  county_day$month <- substr(county_day$Date.Local, 1, 7)
  pm <- aggregate(Arithmetic.Mean ~ county + month, county_day, mean)
  coverage <- aggregate(Date.Local ~ county + month, county_day, length)
  names(pm)[3] <- "pm25_ug_m3"
  names(coverage)[3] <- "monitoring_days"
  pm <- merge(pm, coverage, by = c("county", "month"))
  stopifnot(nrow(pm) == length(sites) * length(years) * 12)

  wonder <- read.csv(file.path(input, "wonder-ca.csv"), check.names = FALSE,
                     fill = TRUE, colClasses = "character")
  cause_codes <- c("I00-I99", "J00-J98")
  cause_names <- c("Circulatory disease", "Respiratory disease")
  observed <- wonder[wonder[["County Code"]] %in% sites &
                     wonder[["ICD Chapter Code"]] %in% cause_codes, ]
  deaths <- data.frame(
    county = observed[["County Code"]],
    month = gsub("/", "-", observed[["Month Code"]], fixed = TRUE),
    outcome = cause_names[match(observed[["ICD Chapter Code"]], cause_codes)],
    deaths = suppressWarnings(as.integer(observed$Deaths))
  )
  stopifnot(!anyDuplicated(deaths[c("county", "month", "outcome")]),
            all(deaths$deaths[!is.na(deaths$deaths)] >= 10))
  matched <- merge(deaths, pm, by = c("county", "month"))
  matched <- subset(matched, monitoring_days >= 20 & !is.na(deaths))
  matched$year <- substr(matched$month, 1, 4)
  matched$calendar_month <- substr(matched$month, 6, 7)
  matched$days <- vapply(matched$month, function(value) {
    start <- as.Date(paste0(value, "-01"))
    as.integer(seq(start, by = "month", length.out = 2)[2] - start)
  }, integer(1))
  matched$pm_step <- matched$pm25_ug_m3 / 5
  estimates <- do.call(rbind, lapply(cause_names, function(cause) {
    d <- matched[matched$outcome == cause, ]
    model <- glm(deaths ~ pm_step + interaction(county, year) + factor(calendar_month),
                 family = quasipoisson(), offset = log(days), data = d)
    stopifnot(model$converged, !anyNA(coef(model)))
    beta <- coef(model)[["pm_step"]]
    margin <- qt(0.975, df.residual(model)) * sqrt(vcov(model)["pm_step", "pm_step"])
    data.frame(
      exposure = cause, estimate = exp(beta), lower = exp(beta - margin), upper = exp(beta + margin),
      county_months = nrow(d)
    )
  }))
  estimates$exposure <- factor(estimates$exposure, levels = rev(cause_names))
  save_plot(plot_estimates(estimates, "Monthly deaths ratio per +5 µg/m³ PM₂.₅", 1),
            "us-pm25-mortality", height = 3.6)
  save_data(matched[c("county", "month", "outcome", "deaths", "pm25_ug_m3", "monitoring_days")],
            "us-pm25-matched")
  save_data(estimates, "us-pm25-estimates")
  save_summary(list(
    counties = length(sites), possible_county_months = nrow(pm),
    available_death_rows = nrow(deaths), matched_rows = nrow(matched),
    estimates = estimates
  ), "us-pm25")
}

chap <- function() {
  years <- c(2022, 2025)
  files <- file.path(input, paste0("chap-", years, ".nc"))
  checksums <- c("f484925215022c1c8e415375a5c98f0a", "aa2695d43d6d4bee438abb2cf49a85d3")
  stopifnot(identical(unname(tools::md5sum(files)), checksums))
  grids <- lapply(files, terra::rast)
  stopifnot(terra::compareGeom(grids[[1]], grids[[2]]))
  factor_for_display <- 16
  maps <- do.call(rbind, lapply(seq_along(grids), function(i) {
    grid <- grids[[i]]
    names(grid) <- "pm25_ug_m3"
    display <- terra::aggregate(grid, fact = factor_for_display, fun = "mean", na.rm = TRUE)
    data <- terra::as.data.frame(display, xy = TRUE, na.rm = TRUE)
    data$year <- years[i]
    data
  }))
  stopifnot(nrow(maps) > 0, all(is.finite(maps$pm25_ug_m3)))
  map <- ggplot(maps, aes(x, y, fill = pm25_ug_m3)) +
    geom_raster() +
    facet_wrap(vars(year)) +
    scale_fill_viridis_c(option = "C", limits = c(0, max(maps$pm25_ug_m3))) +
    scale_x_continuous(breaks = seq(80, 130, 10), labels = function(x) paste0(x, "°E")) +
    scale_y_continuous(breaks = seq(20, 50, 10), labels = function(y) paste0(y, "°N")) +
    coord_quickmap(expand = FALSE) +
    labs(x = NULL, y = NULL, fill = "Annual PM₂.₅ (µg/m³)")
  save_plot(map, "chap-pm25", width = 9.4, height = 4.6)
  maps$pm25_ug_m3 <- round(maps$pm25_ug_m3, 3)
  maps$x <- round(maps$x, 5)
  maps$y <- round(maps$y, 5)
  compressed <- gzfile(file.path(output, "chap-display-grid.csv.gz"), open = "wt")
  on.exit(close(compressed), add = TRUE)
  write.csv(maps, compressed, row.names = FALSE)
}

analyses <- list(dengue = dengue, nhanes = nhanes, dhs = dhs, pm25 = epa_pm25, chap = chap)
selection <- if (length(args) == 2) args[2] else names(analyses)
stopifnot(all(selection %in% names(analyses)))
for (name in selection) analyses[[name]]()
