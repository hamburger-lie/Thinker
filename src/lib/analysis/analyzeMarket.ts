import { enrichTrendReport } from "./aiEnricher.ts";
import { buildCharts } from "./buildCharts.ts";
import { normalizeAnalyzeRequest } from "./normalize.ts";
import { calculateTrendReport } from "./ruleEngine.ts";
import type { AnalyzeRequest, AnalyzeResponse } from "./types.ts";

function detectMode(input: AnalyzeRequest): "manual" | "dataset" {
  const hasDatasetProducts = Array.isArray(input.products) && input.products.length > 0;
  const hasDatasetSignals = Array.isArray(input.crawlSignals) && input.crawlSignals.length > 0;
  return hasDatasetProducts || hasDatasetSignals ? "dataset" : "manual";
}

export async function analyzeMarket(input: AnalyzeRequest): Promise<AnalyzeResponse> {
  const normalized = normalizeAnalyzeRequest(input);
  const baseReport = calculateTrendReport(normalized);
  const enriched = await enrichTrendReport(baseReport);

  const finalReport = {
    ...baseReport,
    report: enriched.report,
  };

  return {
    mode: detectMode(input),
    report: finalReport,
    charts: buildCharts(finalReport),
    debug: {
      warnings: finalReport.warnings,
      missingSignalFlags: finalReport.missingSignalFlags,
      scoreBreakdown: finalReport.scores.scoreBreakdown,
    },
  };
}
