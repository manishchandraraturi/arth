import { Redis } from '@upstash/redis';
import { env, isUpstashConfigured } from '@/lib/env';

export interface StatsData {
  configured: boolean;
  docs: number;
  flags: number;
}

const DOCS_KEY = 'arth:stats:docs';
const FLAGS_KEY = 'arth:stats:flags';

export async function incrementStats(flagCount: number): Promise<void> {
  if (!isUpstashConfigured()) return;
  try {
    const redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
    await redis.incr(DOCS_KEY);
    if (flagCount > 0) {
      await redis.incrby(FLAGS_KEY, flagCount);
    }
  } catch {
    // Non-fatal stats increment
  }
}

export async function getStats(): Promise<StatsData> {
  if (!isUpstashConfigured()) {
    return { configured: false, docs: 0, flags: 0 };
  }
  try {
    const redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
    const [docs, flags] = await Promise.all([
      redis.get<number>(DOCS_KEY),
      redis.get<number>(FLAGS_KEY),
    ]);
    return {
      configured: true,
      docs: Number(docs ?? 0),
      flags: Number(flags ?? 0),
    };
  } catch {
    return { configured: false, docs: 0, flags: 0 };
  }
}
