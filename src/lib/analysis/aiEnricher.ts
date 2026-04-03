import type { RuleEngineResult } from "./types.ts";

interface AiEnhancementResult {
  report: RuleEngineResult["report"];
  aiUsed: boolean;
}

function buildFallbackReport(report: RuleEngineResult): AiEnhancementResult {
  const summaryPrefix =
    report.scores.momentumScore >= 65
      ? "建议把它当成重点观察方向。"
      : "建议先把它当成预研方向，不要急着大规模投入。";

  return {
    aiUsed: false,
    report: {
      ...report.report,
      bossSummary: `${summaryPrefix}${report.report.bossSummary}`,
      anomalyReview:
        report.report.anomalyReview.length > 0
          ? report.report.anomalyReview
          : ["暂无明显异常样本，但建议继续补充外部热度与竞品数据。"],
    },
  };
}

export async function enrichTrendReport(report: RuleEngineResult): Promise<AiEnhancementResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return buildFallbackReport(report);
  }

  try {
    const prompt = [
      "你是产业研究分析师，请把下面结构化结果整理成老板能看懂的结论。",
      "只返回 JSON，字段包含 bossSummary、topOpportunities、topRisks、recommendedDirections、anomalyReview。",
      JSON.stringify({
        signals: report.signals,
        scores: report.scores,
        report: report.report,
        warnings: report.warnings,
      }),
    ].join("\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      },
    );

    if (!response.ok) {
      return buildFallbackReport(report);
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return buildFallbackReport(report);
    }

    const parsed = JSON.parse(text) as Partial<RuleEngineResult["report"]>;

    return {
      aiUsed: true,
      report: {
        ...report.report,
        ...parsed,
        topOpportunities: parsed.topOpportunities ?? report.report.topOpportunities,
        topRisks: parsed.topRisks ?? report.report.topRisks,
        recommendedDirections: parsed.recommendedDirections ?? report.report.recommendedDirections,
        anomalyReview: parsed.anomalyReview ?? report.report.anomalyReview,
        bossSummary: parsed.bossSummary ?? report.report.bossSummary,
      },
    };
  } catch {
    return buildFallbackReport(report);
  }
}
