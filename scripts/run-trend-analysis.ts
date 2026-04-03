import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { analyzeMarket } from "../src/lib/analysis/analyzeMarket.ts";
import type { AnalyzeRequest, AnalyzeResponse } from "../src/lib/analysis/types.ts";

interface RunTrendAnalysisOptions {
  input?: AnalyzeRequest;
  inputFile?: string;
}

export async function runTrendAnalysis(
  options: RunTrendAnalysisOptions,
): Promise<AnalyzeResponse> {
  if (!options.input && !options.inputFile) {
    throw new Error("Either input or inputFile must be provided");
  }

  if (options.input) {
    return analyzeMarket(options.input);
  }

  const raw = await readFile(options.inputFile!, "utf8");
  const parsed = JSON.parse(raw) as AnalyzeRequest;
  return analyzeMarket(parsed);
}

const isDirectRun = import.meta.url === pathToFileURL(process.argv[1] ?? "").href;

if (isDirectRun) {
  const inputFile = process.argv[2];

  runTrendAnalysis({ inputFile })
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown runner error";
      console.error(message);
      process.exit(1);
    });
}
