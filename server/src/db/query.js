import neo4j from 'neo4j-driver';
import { driver } from './driver.js';

function normalizeNeo4jValue(value) {
  if (neo4j.isInt(value)) {
    return value.toNumber();
  }

  if (Array.isArray(value)) {
    return value.map(normalizeNeo4jValue);
  }

  if (value && typeof value === 'object') {
    const normalized = {};

    for (const [key, child] of Object.entries(value)) {
      normalized[key] = normalizeNeo4jValue(child);
    }

    return normalized;
  }

  return value;
}

export async function runQuery(cypher, params = {}) {
  const session = driver.session();

  try {
    const result = await session.run(cypher, params);

    return result.records.map((record) =>
      normalizeNeo4jValue(record.toObject())
    );
  } finally {
    await session.close();
  }
}