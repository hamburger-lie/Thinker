import test from "node:test";
import assert from "node:assert/strict";

import { analyzeMarket } from "../../src/lib/analysis/analyzeMarket.ts";

test("analyzeMarket returns a structured report and charts without AI configuration", async () => {
  const response = await analyzeMarket({
    industry: "宠物护理",
    description: "主推智能冷疗梳，强调 AI 检测、静音、便携和居家护理",
    products: [
      {
        company: "妙尾工厂",
        主推产品: "智能冷疗梳",
        核心卖点: "AI检测 静音冷疗 便携",
        产品描述: "面向宠物家庭的智能护理设备",
      },
      {
        company: "暖爪科技",
        主推产品: "感温按摩梳",
        核心卖点: "智能感温 低噪 舒缓",
        产品描述: "感温按摩和居家舒缓",
      },
    ],
    crawlSignals: [
      {
        keyword: "智能冷疗",
        search_growth: 33,
        mention_count: 20,
        content_growth: 26,
        competition_count: 7,
        platform_count: 3,
      },
    ],
  });

  assert.equal(response.mode, "dataset");
  assert.ok(response.report.scores.momentumScore > 0);
  assert.ok(response.report.report.bossSummary.length > 0);
  assert.ok(response.charts.wordCloudData.length > 0);
  assert.ok(response.charts.scatterData.length > 0);
  assert.ok(Array.isArray(response.debug.warnings));
});

test("analyzeMarket falls back to manual mode and surfaces missing-signal warnings", async () => {
  const response = await analyzeMarket({
    industry: "家居收纳",
    description: "折叠免安装收纳柜，主打窄缝利用",
  });

  assert.equal(response.mode, "manual");
  assert.ok(response.debug.missingSignalFlags.includes("missing_crawl_signals"));
  assert.ok(response.report.report.recommendedDirections.length > 0);
});
