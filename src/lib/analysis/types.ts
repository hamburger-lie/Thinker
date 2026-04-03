export type LooseRecord = Record<string, unknown>;

export interface AnalyzeRequest {
  industry?: string;
  description?: string;
  products?: LooseRecord[];
  crawlSignals?: LooseRecord[];
}

export interface NormalizedProductRecord extends LooseRecord {
  companyName: string;
  productName: string;
  productLine: string;
  sellingPointsText: string;
  productDescription: string;
  sourceType: string;
  sourceUrl: string;
}

export interface NormalizedCrawlSignal extends LooseRecord {
  keyword: string;
  searchGrowth: number;
  mentionCount: number;
  contentGrowth: number;
  competitionCount: number;
  platformCount: number;
  capturedAt: string;
}

export interface NormalizedAnalyzeInput {
  industry: string;
  description: string;
  products: NormalizedProductRecord[];
  crawlSignals: NormalizedCrawlSignal[];
}

export interface ScoreBreakdownItem {
  label: string;
  score: number;
  detail: string;
}

export interface TrendReport {
  inputSummary: {
    industry: string;
    productCount: number;
    companyCount: number;
    crawlSignalCount: number;
    dataCoverage: number;
    sources: string[];
  };
  signals: {
    emergingFeatures: { name: string; value: number }[];
    heatTerms: { name: string; value: number }[];
    competitionClusters: { name: string; value: number }[];
    replacementTrend: { label: string; value: number }[];
  };
  scores: {
    sparkScore: number;
    fuelScore: number;
    frictionScore: number;
    momentumScore: number;
    confidenceScore: number;
    scoreBreakdown: ScoreBreakdownItem[];
  };
  report: {
    marketStage: string;
    topOpportunities: string[];
    topRisks: string[];
    recommendedDirections: string[];
    bossSummary: string;
    anomalyReview: string[];
  };
}

export interface RuleEngineResult extends TrendReport {
  warnings: string[];
  missingSignalFlags: string[];
}

export interface TrendCharts {
  wordCloudData: { name: string; value: number }[];
  scatterData: { name: string; x: number; y: number }[];
  areaChartData: { month: string; newFeature: number; oldFeature: number }[];
}

export interface AnalyzeResponse {
  mode: "manual" | "dataset";
  report: RuleEngineResult;
  charts: TrendCharts;
  debug: {
    warnings: string[];
    missingSignalFlags: string[];
    scoreBreakdown: ScoreBreakdownItem[];
  };
}
