import { readFileSync } from "node:fs";
import { runBench } from "./bench.ts";
import { parseVectorFile } from "./vectors.ts";

function usage(): string {
  return "usage: vbench vectors.json --iters 200";
}

function parseArgs(argv: string[]): { path: string; iters: number } {
  let path = "";
  let iters = 200;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--iters") {
      const raw = argv[index + 1];
      if (!raw) throw new Error("--iters needs a value");
      iters = Number(raw);
      index += 1;
      continue;
    }
    if (arg.startsWith("--")) throw new Error(`unknown flag: ${arg}`);
    if (path) throw new Error("only one vector file may be provided");
    path = arg;
  }
  if (!path) throw new Error("missing vectors.json path");
  if (!Number.isInteger(iters) || iters <= 0) throw new Error("--iters must be a positive integer");
  return { path, iters };
}

function formatMs(value: number): string {
  return `${value.toFixed(3)} ms`;
}

export function main(argv: string[]): number {
  try {
    const args = parseArgs(argv);
    const raw = JSON.parse(readFileSync(args.path, "utf8")) as unknown;
    const data = parseVectorFile(raw);
    const result = runBench(data.query, data.vectors, args.iters);
    console.log(`vectors: ${result.vectors}`);
    console.log(`iters: ${result.iters}`);
    console.log(`p50: ${formatMs(result.p50)}`);
    console.log(`p95: ${formatMs(result.p95)}`);
    console.log(`p99: ${formatMs(result.p99)}`);
    console.log(`best: ${formatMs(result.best)}`);
    console.log(`checksum: ${result.checksum.toFixed(4)}`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`vbench: ${message}`);
    console.error(usage());
    return 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = main(process.argv.slice(2));
}
