import type { NormalizedAnalyzeInput, NormalizedProductRecord } from "../../src/lib/analysis/types.ts";

export const petGroomingSlickerProducts: NormalizedProductRecord[] = [
  {
    companyName: "Petmate / JW",
    productName: "JW Gripsoft Self-Cleaning Slicker Brush",
    productLine: "pet grooming",
    sellingPointsText:
      "self-cleaning feature, ergonomic handle, all coat types, rounded head, removes shedding hair",
    productDescription:
      "Suitable for all breeds and all coat types. Ergonomically over-molded handle. The self-cleaning feature removes hair. Rounded head allows grooming in hard-to-reach areas.",
    sourceType: "crawler",
    sourceUrl: "https://www.petmate.com/products/jw-gripsoft-self-cleaning-slicker-brush",
  },
  {
    companyName: "Four Paws",
    productName: "Magic Coat Professional Series Self-Cleaning Slicker Brush",
    productLine: "pet grooming",
    sellingPointsText:
      "spring-loaded button, reduce shedding, contoured head, ergonomic handle, healthy shiny coat",
    productDescription:
      "Designed for convenience to help promote a healthy, shiny coat and reduce shedding. Press the spring-loaded button to release the hair. Contoured head and sturdy ergonomic handle.",
    sourceType: "crawler",
    sourceUrl:
      "https://www.fourpaws.com/products/magic-coat-professional-series-self-cleaning-slicker-brush",
  },
  {
    companyName: "BISSELL",
    productName: "Premium Self-Cleaning Slicker Brush",
    productLine: "pet grooming",
    sellingPointsText:
      "push-button self-cleaning, deep fur reach, remove loose hair, eliminate tangles, non-slip handle",
    productDescription:
      "Self-cleaning brush gets deep into pets fur to remove loose hair and eliminate tangles. Fine wire bristles. Perfect for medium and long coats. Non-slip handle.",
    sourceType: "crawler",
    sourceUrl: "https://www.bissell.com/s/bissell/product/premium-self-cleaning-slicker-brush-25351.html",
  },
  {
    companyName: "Petietec",
    productName: "Petietec Self-Cleaning Slicker Brush Grooming Tool for Dogs",
    productLine: "pet grooming",
    sellingPointsText:
      "reduces shedding, detangles, easy to clean, push-button retraction, ergonomic comfort grip",
    productDescription:
      "Reduces shedding, detangles, removes dirt and debris, keeps coat shiny and healthy. Great for cats and dogs of all fur types. Easy to clean with push-button retraction.",
    sourceType: "crawler",
    sourceUrl: "https://www.petietec.com/petietec-self-cleaning-slicker-brush-grooming-tool-for-dogs.html",
  },
];

export const highNoveltyLowCompetitionInput: NormalizedAnalyzeInput = {
  industry: "home therapy device",
  description: "fixture",
  products: [
    {
      companyName: "A",
      productName: "AI cold-therapy wrap",
      productLine: "therapy",
      sellingPointsText: "AI检测 冷疗 静音 便携 定制",
      productDescription: "智能冷疗和个性化反馈",
      sourceType: "fixture",
      sourceUrl: "",
    },
    {
      companyName: "B",
      productName: "Smart recovery patch",
      productLine: "therapy",
      sellingPointsText: "智能 感温 自动 恢复 便携",
      productDescription: "面向家庭恢复的新型设备",
      sourceType: "fixture",
      sourceUrl: "",
    },
  ],
  crawlSignals: [
    {
      keyword: "AI cold therapy",
      searchGrowth: 42,
      mentionCount: 28,
      contentGrowth: 36,
      competitionCount: 3,
      platformCount: 4,
      capturedAt: "",
    },
  ],
};

export const highHeatHighFrictionInput: NormalizedAnalyzeInput = {
  industry: "portable beauty device",
  description: "fixture",
  products: [
    {
      companyName: "A",
      productName: "Portable beauty wand A",
      productLine: "beauty",
      sellingPointsText: "爆款 热卖 低价 同款 提拉紧致",
      productDescription: "热门便携美容棒",
      sourceType: "fixture",
      sourceUrl: "",
    },
    {
      companyName: "B",
      productName: "Portable beauty wand B",
      productLine: "beauty",
      sellingPointsText: "爆款 热卖 低价 同款 提拉紧致",
      productDescription: "热门便携美容棒",
      sourceType: "fixture",
      sourceUrl: "",
    },
  ],
  crawlSignals: [
    {
      keyword: "portable beauty wand",
      searchGrowth: 50,
      mentionCount: 40,
      contentGrowth: 32,
      competitionCount: 25,
      platformCount: 6,
      capturedAt: "",
    },
  ],
};

export const lowSignalSparseInput: NormalizedAnalyzeInput = {
  industry: "misc niche category",
  description: "",
  products: [],
  crawlSignals: [],
};
