import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runTrendAnalysis } from "../../scripts/run-trend-analysis.ts";

test("runTrendAnalysis accepts a parsed object and returns AnalyzeResponse", async () => {
  const result = await runTrendAnalysis({
    input: {
      industry: "home therapy device",
      description: "runner object input",
    },
  });

  assert.ok(result.report);
  assert.ok(result.charts);
  assert.ok(result.debug);
});

test("runTrendAnalysis reads JSON input from file path", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "trend-runner-"));
  const filePath = path.join(dir, "input.json");
  await writeFile(
    filePath,
    JSON.stringify({
      industry: "pet grooming slicker brush",
      description: "runner file input",
    }),
    "utf8",
  );

  const result = await runTrendAnalysis({ inputFile: filePath });
  assert.equal(result.mode, "manual");
});

test("runTrendAnalysis throws a clear error when no input is provided", async () => {
  await assert.rejects(
    () => runTrendAnalysis({}),
    /Either input or inputFile must be provided/,
  );
});

test("runTrendAnalysis CLI prints AnalyzeResponse JSON", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "trend-runner-cli-"));
  const filePath = path.join(dir, "input.json");
  await writeFile(
    filePath,
    JSON.stringify({
      industry: "portable cold pack",
      description: "runner cli input",
    }),
    "utf8",
  );

  const scriptPath = fileURLToPath(new URL("../../scripts/run-trend-analysis.ts", import.meta.url));
  const result = spawnSync(process.execPath, ["--import", "tsx", scriptPath, filePath], {
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(result.stdout);
  assert.ok(parsed.mode);
  assert.ok(parsed.report);
  assert.ok(parsed.charts);
  assert.ok(parsed.debug);
});
