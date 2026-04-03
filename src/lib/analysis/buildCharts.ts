import type { RuleEngineResult, TrendCharts } from "./types.ts";

export function buildCharts(report: RuleEngineResult): TrendCharts {
  const wordCloudData =
    report.signals.emergingFeatures.length > 0
      ? report.signals.emergingFeatures
      : [{ name: "样本不足", value: 20 }];

  const scatterData = [
    {
      name: "当前赛道",
      x: report.scores.frictionScore,
      y: report.scores.fuelScore,
    },
    ...report.signals.heatTerms.slice(0, 4).map((item, index) => ({
      name: item.name,
      x: Math.min(95, report.scores.frictionScore + index * 6),
      y: Math.max(10, Math.min(100, item.value)),
    })),
  ];

  const areaChartData = [
    { month: "1期", newFeature: 20, oldFeature: 80 },
    { month: "2期", newFeature: 35, oldFeature: 70 },
    { month: "3期", newFeature: 50, oldFeature: 58 },
    {
      month: "4期",
      newFeature: Math.min(95, Math.round(report.scores.sparkScore)),
      oldFeature: Math.max(5, 100 - Math.round(report.scores.sparkScore)),
    },
  ];

  return {
    wordCloudData,
    scatterData,
    areaChartData,
  };
}
