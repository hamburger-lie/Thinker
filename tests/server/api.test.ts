import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

import { createConfiguredApp } from "../../server.ts";
import { petGroomingSlickerProducts } from "../analysis/fixtures.ts";

async function withServer(
  handler: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const app = await createConfiguredApp({ includeFrontend: false });
  const server = app.listen(0);

  try {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", () => resolve());
      server.once("error", reject);
    });

    const address = server.address() as AddressInfo;
    await handler(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
}

test("POST /api/analyze returns 400 when no usable payload is provided", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    assert.equal(response.status, 400);
    const payload = (await response.json()) as { error?: string };
    assert.match(payload.error ?? "", /请至少提供/);
  });
});

test("POST /api/analyze returns structured report for real scraped fixture data", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        industry: "pet grooming slicker brush",
        description: "real scraped fixture",
        products: petGroomingSlickerProducts,
      }),
    });

    assert.equal(response.status, 200);

    const payload = (await response.json()) as {
      report: {
        scores: {
          frictionScore: number;
          momentumScore: number;
        };
        signals: {
          emergingFeatures: Array<{ name: string }>;
        };
        report: {
          topRisks: string[];
        };
      };
      debug: {
        warnings: string[];
      };
    };

    assert.ok(payload.report.scores.frictionScore >= 40);
    assert.ok(payload.report.scores.momentumScore < 50);
    assert.ok(payload.report.signals.emergingFeatures.every((item) => item.name !== "ai"));
    assert.ok(payload.report.report.topRisks.some((item) => item.includes("同质")));
    assert.ok(payload.debug.warnings.includes("data_insufficient"));
  });
});
