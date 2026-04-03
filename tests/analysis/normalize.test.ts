import test from "node:test";
import assert from "node:assert/strict";

import { normalizeAnalyzeRequest } from "../../src/lib/analysis/normalize.ts";

test("normalizeAnalyzeRequest maps loose product aliases into standard fields", () => {
  const normalized = normalizeAnalyzeRequest({
    industry: "宠物护理",
    products: [
      {
        company: "妙尾工厂",
        主推产品: "智能冷敷梳",
        产品描述: "主打 AI 识别皮肤状态，静音冷疗按摩",
        核心卖点: "AI检测 静音冷疗",
      },
      {
        company_name: "",
        product: "",
      },
    ],
    crawlSignals: [
      {
        keyword: "智能冷疗",
        mention_count: 18,
        platform_count: 3,
      },
    ],
  });

  assert.equal(normalized.products.length, 1);
  assert.deepEqual(normalized.products[0], {
    companyName: "妙尾工厂",
    productName: "智能冷敷梳",
    productLine: "",
    sellingPointsText: "AI检测 静音冷疗",
    productDescription: "主打 AI 识别皮肤状态，静音冷疗按摩",
    sourceType: "manual",
    sourceUrl: "",
  });

  assert.equal(normalized.crawlSignals.length, 1);
  assert.equal(normalized.crawlSignals[0].keyword, "智能冷疗");
  assert.equal(normalized.crawlSignals[0].mentionCount, 18);
  assert.equal(normalized.crawlSignals[0].platformCount, 3);
  assert.equal(normalized.industry, "宠物护理");
});

test("normalizeAnalyzeRequest synthesizes manual product text when no product rows are provided", () => {
  const normalized = normalizeAnalyzeRequest({
    industry: "家居收纳",
    description: "主推折叠免安装收纳柜，强调窄缝利用和静音滑轮",
  });

  assert.equal(normalized.products.length, 1);
  assert.equal(normalized.products[0].productName, "家居收纳机会样本");
  assert.match(normalized.products[0].sellingPointsText, /折叠免安装收纳柜/);
  assert.match(normalized.products[0].productDescription, /静音滑轮/);
});
