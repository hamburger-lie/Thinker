import React, { useState } from "react";
import ReactECharts from "echarts-for-react";
import { AlertTriangle, Search, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import type { AnalyzeResponse as SharedAnalyzeResponse } from "../lib/analysis/types.ts";

type AnalyzeResponse = SharedAnalyzeResponse;

const stageLabels: Record<string, string> = {
  growth: "增长窗口",
  contested: "竞争加剧",
  early: "前期观察",
};

function ResultList({
  title,
  items,
  accent,
}: {
  title: string;
  items: string[];
  accent: string;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-5 shadow-xl">
      <h3 className={`mb-3 text-lg font-semibold ${accent}`}>{title}</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item} className="rounded-xl bg-neutral-950/70 px-4 py-3 text-sm text-neutral-200">
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!industry.trim() && !description.trim()) {
      setError("请至少输入行业名称或补充描述");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ industry, description }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || "网络响应异常");
      }

      const analysis = (await response.json()) as AnalyzeResponse;
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError("分析过程中出现错误，请重试");
    } finally {
      setLoading(false);
    }
  };

  const getWordCloudOption = () => {
    if (!result) return {};

    const data = result.charts.wordCloudData.map((item, index) => ({
      name: item.name,
      value: [
        12 + ((index * 17) % 70),
        18 + ((index * 23) % 60),
        item.value,
      ],
    }));

    return {
      backgroundColor: "transparent",
      tooltip: {
        formatter: (params: { data: { name: string; value: [number, number, number] } }) =>
          `${params.data.name}: ${params.data.value[2]} 热度`,
      },
      xAxis: { show: false, min: 0, max: 100 },
      yAxis: { show: false, min: 0, max: 100 },
      visualMap: {
        show: false,
        min: 0,
        max: 100,
        inRange: {
          color: ["#0f766e", "#f59e0b", "#ef4444"],
        },
      },
      series: [
        {
          type: "scatter",
          symbol: "circle",
          symbolSize: (value: [number, number, number]) => Math.max(28, value[2]),
          label: {
            show: true,
            formatter: "{b}",
            color: "#f8fafc",
            fontSize: 14,
            fontWeight: "bold",
          },
          itemStyle: {
            shadowBlur: 10,
            shadowColor: "rgba(0, 0, 0, 0.45)",
          },
          data,
        },
      ],
    };
  };

  const getQuadrantOption = () => {
    if (!result) return {};

    return {
      backgroundColor: "transparent",
      tooltip: {
        formatter: (params: { data: { value: [number, number]; name: string } }) =>
          `${params.data.name}<br/>阻力: ${params.data.value[0]}<br/>热度: ${params.data.value[1]}`,
      },
      xAxis: {
        type: "value",
        min: 0,
        max: 100,
        name: "竞争阻力",
        nameTextStyle: { color: "#a3a3a3" },
        splitLine: { show: false },
        axisLabel: { color: "#a3a3a3" },
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 100,
        name: "市场热度",
        nameTextStyle: { color: "#a3a3a3" },
        splitLine: { show: false },
        axisLabel: { color: "#a3a3a3" },
      },
      series: [
        {
          type: "scatter",
          data: result.charts.scatterData.map((item) => ({
            value: [item.x, item.y],
            name: item.name,
          })),
          label: { show: true, formatter: "{b}", position: "top", color: "#f8fafc" },
          itemStyle: { color: "#14b8a6", shadowBlur: 10, shadowColor: "rgba(0,0,0,0.4)" },
          symbolSize: 18,
          markArea: {
            silent: true,
            label: { position: "insideTopLeft", color: "#fff", fontSize: 13, opacity: 0.85, padding: 10 },
            data: [
              [
                { name: "可重点布局", xAxis: 0, yAxis: 50, itemStyle: { color: "rgba(20, 184, 166, 0.14)" } },
                { xAxis: 50, yAxis: 100 },
              ],
              [
                { name: "高热高卷", xAxis: 50, yAxis: 50, itemStyle: { color: "rgba(245, 158, 11, 0.14)" } },
                { xAxis: 100, yAxis: 100 },
              ],
              [
                { name: "谨慎进入", xAxis: 50, yAxis: 0, itemStyle: { color: "rgba(239, 68, 68, 0.12)" } },
                { xAxis: 100, yAxis: 50 },
              ],
            ],
          },
        },
      ],
    };
  };

  const getGaugeOption = () => {
    if (!result) return {};

    return {
      backgroundColor: "transparent",
      series: [
        {
          type: "gauge",
          startAngle: 180,
          endAngle: 0,
          min: 0,
          max: 100,
          splitNumber: 10,
          axisLine: {
            lineStyle: {
              width: 26,
              color: [
                [0.4, "#2563eb"],
                [0.7, "#14b8a6"],
                [1, "#f97316"],
              ],
            },
          },
          pointer: {
            icon: "path://M12.8,0.7l12,40.1H0.7L12.8,0.7z",
            length: "12%",
            width: 18,
            offsetCenter: [0, "-58%"],
            itemStyle: { color: "auto" },
          },
          axisTick: { length: 10, lineStyle: { color: "auto", width: 2 } },
          splitLine: { length: 18, lineStyle: { color: "auto", width: 4 } },
          axisLabel: { color: "#a3a3a3", distance: -52, fontSize: 12 },
          title: { offsetCenter: [0, "-18%"], fontSize: 18, color: "#fff" },
          detail: {
            fontSize: 34,
            offsetCenter: [0, "20%"],
            valueAnimation: true,
            formatter: (value: number) => {
              if (value >= 75) return `{score|${value}分}\n{desc|可重点推进}`;
              if (value >= 50) return `{score|${value}分}\n{desc|建议继续验证}`;
              return `{score|${value}分}\n{desc|先补数据再决定}`;
            },
            rich: {
              score: { fontSize: 34, color: "#fff", fontWeight: "bold" },
              desc: { fontSize: 14, color: "#a3a3a3", paddingTop: 8 },
            },
          },
          data: [{ value: result.report.scores.momentumScore, name: "趋势动能" }],
        },
      ],
    };
  };

  const getAreaOption = () => {
    if (!result) return {};

    return {
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      legend: {
        data: ["升级卖点", "传统卖点"],
        textStyle: { color: "#a3a3a3" },
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: result.charts.areaChartData.map((item) => item.month),
        axisLabel: { color: "#a3a3a3" },
      },
      yAxis: {
        type: "value",
        axisLabel: { color: "#a3a3a3" },
        splitLine: { lineStyle: { color: "#262626" } },
      },
      series: [
        {
          name: "升级卖点",
          type: "line",
          smooth: true,
          areaStyle: { opacity: 0.45 },
          itemStyle: { color: "#f97316" },
          data: result.charts.areaChartData.map((item) => item.newFeature),
        },
        {
          name: "传统卖点",
          type: "line",
          smooth: true,
          areaStyle: { opacity: 0.35 },
          itemStyle: { color: "#2563eb" },
          data: result.charts.areaChartData.map((item) => item.oldFeature),
        },
      ],
    };
  };

  return (
    <div className="min-h-screen bg-neutral-950 px-6 py-8 text-neutral-100 md:px-12">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="mb-10 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-neutral-50">
            市场趋势动能分析仪
          </h1>
          <p className="mx-auto max-w-3xl text-lg text-neutral-400">
            先用规则引擎算趋势，再用 AI 整理成老板能看懂的方向建议。前端只负责把结果清楚地摆出来。
          </p>
        </header>

        <div className="mx-auto max-w-4xl rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-2xl">
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
              <input
                type="text"
                value={industry}
                onChange={(event) => setIndustry(event.target.value)}
                placeholder="行业或方向，例如：宠物护理、家居收纳、口腔修复"
                className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 px-5 py-4 text-lg text-neutral-100 outline-none transition focus:border-teal-500/50"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-2xl bg-teal-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="h-6 w-6 rounded-full border-[3px] border-white/30 border-t-white"
                  />
                ) : (
                  <>
                    <Search className="h-5 w-5" />
                    开始分析
                  </>
                )}
              </button>
            </div>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="补充你目前掌握的产品信息、主推卖点、目标客户、爬虫线索等。这里越具体，结果越像真正的经营分析。"
              rows={4}
              className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 px-5 py-4 text-base text-neutral-100 outline-none transition focus:border-teal-500/50"
            />

            {error ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            ) : null}
          </form>
        </div>

        {result ? (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-xl">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-teal-500/15 px-3 py-1 text-sm text-teal-300">
                    {stageLabels[result.report.report.marketStage] ?? result.report.report.marketStage}
                  </span>
                  <span className="rounded-full bg-neutral-800 px-3 py-1 text-sm text-neutral-300">
                    数据覆盖率 {Math.round(result.report.inputSummary.dataCoverage * 100)}%
                  </span>
                  <span className="rounded-full bg-neutral-800 px-3 py-1 text-sm text-neutral-300">
                    置信度 {result.report.scores.confidenceScore} 分
                  </span>
                </div>

                <h2 className="mb-3 text-2xl font-semibold text-neutral-50">
                  老板摘要
                </h2>
                <p className="text-base leading-7 text-neutral-200">{result.report.report.bossSummary}</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl bg-neutral-950/75 p-4">
                    <div className="text-sm text-neutral-400">趋势动能</div>
                    <div className="mt-2 text-3xl font-bold text-neutral-50">
                      {result.report.scores.momentumScore}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-neutral-950/75 p-4">
                    <div className="text-sm text-neutral-400">新奇度</div>
                    <div className="mt-2 text-3xl font-bold text-teal-300">
                      {result.report.scores.sparkScore}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-neutral-950/75 p-4">
                    <div className="text-sm text-neutral-400">市场热度</div>
                    <div className="mt-2 text-3xl font-bold text-amber-300">
                      {result.report.scores.fuelScore}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-neutral-950/75 p-4">
                    <div className="text-sm text-neutral-400">竞争阻力</div>
                    <div className="mt-2 text-3xl font-bold text-rose-300">
                      {result.report.scores.frictionScore}
                    </div>
                  </div>
                </div>

                {result.debug.warnings.length > 0 ? (
                  <div className="mt-5 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4">
                    <div className="mb-2 flex items-center gap-2 text-amber-300">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="font-medium">结果提醒</span>
                    </div>
                    <div className="space-y-1 text-sm text-amber-100">
                      {result.debug.warnings.map((warning) => (
                        <div key={warning}>{warning}</div>
                      ))}
                      {result.debug.missingSignalFlags.map((flag) => (
                        <div key={flag} className="text-amber-200/80">
                          {flag}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-xl">
                <h3 className="mb-2 text-xl font-semibold text-neutral-50">趋势温度计</h3>
                <p className="mb-4 text-sm text-neutral-400">
                  用一眼能看懂的总分，帮你判断是该验证、该推进，还是先继续观察。
                </p>
                <div className="h-72">
                  <ReactECharts option={getGaugeOption()} style={{ height: "100%", width: "100%" }} />
                </div>
              </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-3">
              <ResultList
                title="机会方向"
                items={result.report.report.topOpportunities}
                accent="text-teal-300"
              />
              <ResultList title="主要风险" items={result.report.report.topRisks} accent="text-rose-300" />
              <ResultList
                title="建议动作"
                items={result.report.report.recommendedDirections}
                accent="text-amber-300"
              />
            </section>

            {result.report.report.anomalyReview.length > 0 ? (
              <section className="rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-xl">
                <h3 className="mb-3 text-xl font-semibold text-neutral-50">异常与校正提醒</h3>
                <div className="space-y-2">
                  {result.report.report.anomalyReview.map((item) => (
                    <div key={item} className="rounded-2xl bg-neutral-950/75 px-4 py-3 text-sm text-neutral-200">
                      {item}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-xl">
                <h3 className="mb-2 text-xl font-semibold text-neutral-50">增量卖点词云</h3>
                <p className="mb-4 text-sm text-neutral-400">
                  哪些产品表达更像新增量，能帮助你看主推卖点是否需要升级。
                </p>
                <div className="h-72">
                  <ReactECharts option={getWordCloudOption()} style={{ height: "100%", width: "100%" }} />
                </div>
              </div>

              <div className="rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-xl">
                <h3 className="mb-2 text-xl font-semibold text-neutral-50">新旧替代走势</h3>
                <p className="mb-4 text-sm text-neutral-400">
                  看升级卖点是否正在取代传统表达，帮助判断研发和投放重心。
                </p>
                <div className="h-72">
                  <ReactECharts option={getAreaOption()} style={{ height: "100%", width: "100%" }} />
                </div>
              </div>

              <div className="rounded-3xl border border-neutral-800 bg-neutral-900/95 p-6 shadow-xl lg:col-span-2">
                <h3 className="mb-2 text-xl font-semibold text-neutral-50">热度与竞争象限</h3>
                <p className="mb-4 text-sm text-neutral-400">
                  结合市场热度和竞争阻力，判断当前更像增长窗口还是高热高卷区。
                </p>
                <div className="h-96">
                  <ReactECharts option={getQuadrantOption()} style={{ height: "100%", width: "100%" }} />
                </div>
              </div>
            </section>
          </motion.div>
        ) : !loading ? (
          <div className="mt-20 flex flex-col items-center justify-center text-neutral-500 opacity-60">
            <TrendingUp className="mb-6 h-20 w-20" />
            <p className="text-lg">输入行业和已知产品线索，先看一版结构化趋势结论。</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
