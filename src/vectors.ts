export type VectorRecord = {
  id: string;
  values: number[];
};

export type VectorFile = {
  query: number[];
  vectors: VectorRecord[];
};

function fail(message: string): never {
  throw new Error(message);
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === "number" && Number.isFinite(item));
}

export function parseVectorFile(input: unknown): VectorFile {
  if (typeof input !== "object" || input === null) fail("vector file must be an object");
  const raw = input as Record<string, unknown>;
  if (!isNumberArray(raw.query)) fail("query must be an array of finite numbers");
  if (raw.query.length === 0) fail("query must not be empty");
  if (!Array.isArray(raw.vectors) || raw.vectors.length === 0) fail("vectors must be a non-empty array");
  const dimension = raw.query.length;
  const seen = new Set<string>();
  const vectors = raw.vectors.map((item, index) => {
    if (typeof item !== "object" || item === null) fail(`vector ${index} must be an object`);
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || record.id.length === 0) fail(`vector ${index} needs a non-empty id`);
    if (seen.has(record.id)) fail(`duplicate vector id: ${record.id}`);
    seen.add(record.id);
    if (!isNumberArray(record.values)) fail(`vector ${record.id} values must be finite numbers`);
    if (record.values.length !== dimension) {
      fail(`vector ${record.id} has dimension ${record.values.length}, expected ${dimension}`);
    }
    return { id: record.id, values: record.values.slice() };
  });
  return { query: raw.query.slice(), vectors };
}
