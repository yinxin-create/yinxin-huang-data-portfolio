# Run from the repository root: Rscript public/data/chicago/analysis.R
# Install dlnm, ggplot2, svglite, and jsonlite before running.
suppressPackageStartupMessages({
  library(dlnm)
  library(splines)
  library(ggplot2)
})

output <- "public/data/chicago"
data(chicagoNMMAPS, package = "dlnm")
daily <- chicagoNMMAPS[order(chicagoNMMAPS$date), ]
stopifnot(all(diff(daily$date) == 1))

heat_lag <- 7L
pollution_days <- 3L
pollution_increment <- 10
reference_temp <- 22
hot_temp <- 28
years <- length(unique(daily$year))

# Build lags on the full calendar before the model excludes incomplete rows.
trailing_mean <- function(x) {
  as.numeric(stats::filter(x, rep(1 / pollution_days, pollution_days), sides = 1))
}
daily$pm10_mean <- trailing_mean(daily$pm10)
daily$o3_mean <- trailing_mean(daily$o3)
temp_basis <- crossbasis(
  daily$temp, lag = heat_lag,
  argvar = list(fun = "ns", df = 4),
  arglag = list(fun = "ns", df = 3)
)

outcomes <- c(death = "All non-accidental", cvd = "Cardiovascular", resp = "Respiratory")
exposures <- c("Heat", "PM10", "Ozone")
models <- lapply(names(outcomes), function(outcome) {
  formula <- reformulate(
    c("temp_basis", "pm10_mean", "o3_mean", "ns(dptp, df = 3)",
      "ns(time, df = 7 * years)", "dow"),
    response = outcome
  )
  model <- glm(formula, family = quasipoisson(), data = daily, na.action = na.exclude)
  stopifnot(model$converged, all(is.finite(coef(model))))
  model
})

temperature_grid <- sort(unique(c(
  seq(19, quantile(daily$temp, 0.99), length.out = 125), reference_temp, hot_temp
)))
heat_predictions <- lapply(models, function(model) {
  crosspred(temp_basis, model, cen = reference_temp, at = temperature_grid)
})

as_estimate <- function(rr, lower, upper) {
  data.frame(rr = unname(rr), lower = unname(lower), upper = unname(upper))
}

pollution_estimate <- function(model, term) {
  beta <- unname(coef(model)[term])
  se <- sqrt(vcov(model)[term, term])
  margin <- qnorm(0.975) * se
  as_estimate(
    exp(pollution_increment * beta),
    exp(pollution_increment * (beta - margin)),
    exp(pollution_increment * (beta + margin))
  )
}

results <- do.call(rbind, lapply(seq_along(models), function(i) {
  heat <- heat_predictions[[i]]
  index <- match(hot_temp, heat$predvar)
  estimates <- rbind(
    as_estimate(heat$allRRfit[index], heat$allRRlow[index], heat$allRRhigh[index]),
    pollution_estimate(models[[i]], "pm10_mean"),
    pollution_estimate(models[[i]], "o3_mean")
  )
  data.frame(
    outcome = unname(outcomes[i]),
    exposure = exposures,
    compared = c(
      sprintf("%d °C vs %d °C, lags 0–%d", hot_temp, reference_temp, heat_lag),
      rep(sprintf("+%d units, %d-day mean", pollution_increment, pollution_days), 2)
    ),
    model_days = nobs(models[[i]]),
    estimates
  )
}))

stopifnot(
  nrow(results) == 9L, all(is.finite(as.matrix(results[c("rr", "lower", "upper")]))),
  all(results$lower <= results$rr), all(results$rr <= results$upper)
)

metadata <- list(
  first_day = as.character(min(daily$date)),
  last_day = as.character(max(daily$date)),
  calendar_days = nrow(daily),
  model_days = nobs(models[[1]]),
  missing_pm10 = sum(is.na(daily$pm10)),
  r_version = as.character(getRversion()),
  dlnm_version = as.character(packageVersion("dlnm")),
  estimates = results
)
write.csv(results, file.path(output, "estimates.csv"), row.names = FALSE)
jsonlite::write_json(metadata, file.path(output, "summary.json"), auto_unbox = TRUE,
                     pretty = TRUE, digits = 8)

ink <- "#CBD1DD"
accent <- "#15F5D6"
background <- "#040718"
strip <- "#0F3751"
chart_theme <- theme_minimal(base_size = 13) +
  theme(
    text = element_text(colour = ink),
    axis.text = element_text(colour = ink, size = 12),
    axis.title = element_text(colour = ink, face = "bold"),
    panel.grid.minor = element_blank(),
    panel.grid.major = element_line(colour = strip),
    plot.background = element_rect(fill = background, colour = NA),
    plot.margin = margin(10, 14, 8, 10)
  )

heat <- heat_predictions[[1]]
curve <- data.frame(
  temperature = heat$predvar, rr = heat$allRRfit,
  lower = heat$allRRlow, upper = heat$allRRhigh
)
heat_chart <- ggplot(curve, aes(temperature, rr)) +
  geom_ribbon(aes(ymin = lower, ymax = upper), fill = accent, alpha = 0.19) +
  geom_hline(yintercept = 1, colour = ink, linetype = "dashed", linewidth = 0.5) +
  geom_line(colour = accent, linewidth = 1.05) +
  geom_point(data = subset(curve, temperature %in% c(reference_temp, hot_temp)),
             colour = accent, size = 2.4) +
  scale_x_continuous(breaks = c(20, 22, 24, 26, 28)) +
  labs(x = "Daily mean temperature (°C)", y = "Cumulative relative risk") +
  chart_theme +
  theme(panel.grid.major.x = element_blank())

forest_data <- results
forest_data$exposure <- factor(forest_data$exposure, levels = exposures,
                               labels = c("Heat", "PM₁₀", "Ozone"))
forest_data$outcome <- factor(forest_data$outcome, levels = rev(unname(outcomes)))
forest_chart <- ggplot(forest_data, aes(rr, outcome)) +
  geom_vline(xintercept = 1, colour = ink, linetype = "dashed", linewidth = 0.5) +
  geom_segment(aes(x = lower, xend = upper, yend = outcome),
               colour = accent, linewidth = 0.8) +
  geom_point(colour = accent, size = 2.5) +
  facet_wrap(vars(exposure), ncol = 1, scales = "free_x") +
  scale_x_continuous(breaks = function(limits) sort(unique(c(1, pretty(limits, n = 3))))) +
  labs(x = "Relative risk (95% CI)", y = NULL) +
  chart_theme +
  theme(
    panel.grid.major.y = element_blank(),
    panel.spacing.y = unit(0.6, "lines"),
    strip.text = element_text(colour = "#F17AF2", face = "bold", hjust = 0),
    strip.background = element_rect(fill = strip, colour = NA)
  )

ggsave(file.path(output, "heat-curve.svg"), heat_chart, device = svglite::svglite,
       width = 6.6, height = 4.05, units = "in")
ggsave(file.path(output, "relative-risks.svg"), forest_chart, device = svglite::svglite,
       width = 6.6, height = 5.75, units = "in")

session <- trimws(capture.output(sessionInfo()), which = "right")
writeLines(session, file.path(output, "session-info.txt"))
