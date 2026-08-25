import neo4j from 'neo4j-driver';
import { env } from '../config/env.js';

export const driver = neo4j.driver(
  env.uri,
  neo4j.auth.basic(env.user, env.password),
  { maxConnectionPoolSize: 20 }
);

export async function verifyDatabase() {
  const session = driver.session();
  try {
    await session.run('RETURN 1 AS ok');
  } finally {
    await session.close();
  }
}

export async function closeDatabase() {
  await driver.close();
}
