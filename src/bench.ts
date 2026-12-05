import { performance } from "node:perf_hooks";
import type { VectorRecord } from "./vectors.ts";

export type Score = {
  id: string;
  score: number;
};

export type BenchResult = {
  vectors: number;
  iters: number;
  p50: number;
  p95: number;
  p99: number;
  best: number;
  checksum: number;
};

export function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length !== right.length) throw new Error("dimension mismatch");
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index];
    const b = right[index];
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  if (leftNorm === 0 || rightNorm === 0) return 0;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export function scoreVectors(query: number[], vectors: VectorRecord[]): Score[] {
  return vectors
    .map((vector) => ({ id: vector.id, score: cosineSimilarity(query, vector.values) }))
    .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id));
}

export function percentile(samples: number[], p: number): number {
  if (samples.length === 0) throw new Error("samples must not be empty");
  if (!Number.isFinite(p) || p < 0 || p > 100) throw new Error("percentile must be in [0,100]");
  const sorted = [...samples].sort((left, right) => left - right);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  const index = Math.min(sorted.length - 1, Math.max(0, rank));
  return sorted[index];
}

export function runBench(query: number[], vectors: VectorRecord[], iters: number): BenchResult {
  if (!Number.isInteger(iters) || iters <= 0) throw new Error("iters must be a positive integer");
  const samples: number[] = [];
  let checksum = 0;
  for (let run = 0; run < iters; run += 1) {
    const started = performance.now();
    const ranked = scoreVectors(query, vectors);
    samples.push(performance.now() - started);
    checksum += ranked.reduce((sum, item, index) => sum + item.score / (index + 1), 0);
  }
  return {
    vectors: vectors.length,
    iters,
    p50: percentile(samples, 50),
    p95: percentile(samples, 95),
    p99: percentile(samples, 99),
    best: Math.min(...samples),
    checksum: Number(checksum.toFixed(4))
  };
}
