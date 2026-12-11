# vbench-ts

Small TypeScript benchmark for cosine scoring over a JSON vector set. It measures full scoring passes and reports p50/p95/p99 latency plus a checksum so runs can be compared.

## What it does
- Loads `{ "query": [...], "vectors": [{ "id": "...", "values": [...] }] }`.
- Scores every vector with cosine similarity, sorted high to low.
- Runs `--iters` full passes and times each pass.
- Reports p50, p95, p99, best, and a checksum of the top scores.
- Fails with exit code 2 on malformed JSON, missing fields, or dimension mismatches.

## Usage
```sh
node --experimental-strip-types src/cli.ts vectors.json --iters 200
```

Sample output:
```text
vectors: 48
iters: 200
p50: 0.083 ms
p95: 0.114 ms
p99: 0.151 ms
best: 0.071 ms
checksum: 2371.8842
```

## Edge cases
- Zero-norm vectors score 0 instead of NaN.
- `--iters` must be a positive integer.
- The query and every vector must share one dimension.
- Timing uses `performance.now()`; it is indicative, not a formal harness.

## Tests
```sh
npm test
```

No npm dependencies. Node 22+ with type stripping is required.
