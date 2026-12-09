import test from "node:test";
import assert from "node:assert/strict";
import { cosineSimilarity, percentile, runBench, scoreVectors } from "../src/bench.ts";
import { parseVectorFile } from "../src/vectors.ts";

test("cosine handles orthogonal and zero vectors", () => {
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 2]), 0);
  assert.ok(Math.abs(cosineSimilarity([1, 2], [2, 4]) - 1) < 1e-12);
});

test("cosine rejects dimension mismatch", () => {
  assert.throws(() => cosineSimilarity([1], [1, 2]), /dimension/);
});

test("scoreVectors sorts descending and breaks ties by id", () => {
  const scores = scoreVectors([1, 0], [
    { id: "b", values: [1, 0] },
    { id: "a", values: [1, 0] },
    { id: "c", values: [0, 1] }
  ]);
  assert.deepEqual(scores.map((item) => item.id), ["a", "b", "c"]);
  assert.equal(scores[2].score, 0);
});

test("percentile uses nearest rank", () => {
  const samples = [5, 1, 4, 2, 3];
  assert.equal(percentile(samples, 0), 1);
  assert.equal(percentile(samples, 50), 3);
  assert.equal(percentile(samples, 95), 5);
  assert.equal(percentile(samples, 100), 5);
  assert.throws(() => percentile([], 50), /empty/);
});

test("parseVectorFile rejects duplicate ids", () => {
  const input = {
    query: [1, 2],
    vectors: [
      { id: "a", values: [1, 2] },
      { id: "a", values: [3, 4] }
    ]
  };
  assert.throws(() => parseVectorFile(input), /duplicate/);
});

test("parseVectorFile rejects dimension mismatch", () => {
  const input = { query: [1, 2], vectors: [{ id: "a", values: [1] }] };
  assert.throws(() => parseVectorFile(input), /dimension/);
});

test("parseVectorFile returns copies", () => {
  const source = { query: [1, 2], vectors: [{ id: "a", values: [3, 4] }] };
  const parsed = parseVectorFile(source);
  source.query[0] = 99;
  source.vectors[0].values[0] = 99;
  assert.equal(parsed.query[0], 1);
  assert.equal(parsed.vectors[0].values[0], 3);
});

test("runBench reports timings and checksum", () => {
  const data = parseVectorFile({
    query: [1, 0],
    vectors: [
      { id: "near", values: [1, 0] },
      { id: "far", values: [0, 1] }
    ]
  });
  const result = runBench(data.query, data.vectors, 5);
  assert.equal(result.iters, 5);
  assert.equal(result.vectors, 2);
  assert.ok(result.p95 >= 0);
  assert.ok(result.best >= 0);
  assert.ok(result.checksum > 0);
});

test("runBench rejects bad iters", () => {
  assert.throws(() => runBench([1], [{ id: "a", values: [1] }], 0), /positive/);
});
