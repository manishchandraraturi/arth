import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { env, isUpstashConfigured } from '@/lib/env';
import { err, ok, type Result } from '@/lib/errors';

const memoryCounters = new Map<string, number>();

export function resetInMemoryQuotaForTests(): void {
  memoryCounters.clear();
}

export function extractClientIp(
  headers: Pick<Headers, 'get'>,
): string {
  const forwarded = headers.get('x-forwarded-for');
  if (!forwarded) return 'unknown';
  const first = forwarded.split(',')[0]?.trim();
  return first && first.length > 0 ? first : 'unknown';
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

function getTimeKeys(now: Date = new Date()): {
  dayKey: string;
  hourKey: string;
} {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const dayKey = `${yyyy}${mm}${dd}`;
  return {
    dayKey,
    hourKey: `${dayKey}${hh}`,
  };
}

function incrMemory(key: string): number {
  const next = (memoryCounters.get(key) ?? 0) + 1;
  memoryCounters.set(key, next);
  return next;
}

export async function checkAndIncrementQuota(params: {
  ip: string;
  kind: 'analyze' | 'translate';
  now?: Date;
}): Promise<Result<{ remainingDaily: number }>> {
  const { dayKey, hourKey } = getTimeKeys(params.now);
  const ipHash = hashIp(params.ip);
  const rlKey = `arth:rl:${ipHash}:${hourKey}`;
  const dailyKey = `arth:daily:${dayKey}`;

  if (isUpstashConfigured()) {
    const redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });

    const ipCount = await redis.incr(rlKey);
    if (ipCount === 1) {
      await redis.expire(rlKey, 7200);
    }
    if (ipCount > env.PER_IP_HOURLY_CAP) {
      return err(
        'RATE_LIMITED',
        'Too many requests from your connection. Please try again in an hour.',
      );
    }

    if (params.kind === 'analyze') {
      const dailyCount = await redis.incr(dailyKey);
      if (dailyCount === 1) {
        await redis.expire(dailyKey, 172800);
      }
      if (dailyCount > env.DAILY_ANALYSIS_CAP) {
        return err(
          'DAILY_CAP',
          'Daily limit reached. Try the sample or come back tomorrow.',
        );
      }
      return ok({ remainingDaily: Math.max(0, env.DAILY_ANALYSIS_CAP - dailyCount) });
    }

    return ok({ remainingDaily: env.DAILY_ANALYSIS_CAP });
  }

  const ipCount = incrMemory(rlKey);
  if (ipCount > env.PER_IP_HOURLY_CAP) {
    return err(
      'RATE_LIMITED',
      'Too many requests from your connection. Please try again in an hour.',
    );
  }

  if (params.kind === 'analyze') {
    const dailyCount = incrMemory(dailyKey);
    if (dailyCount > env.DAILY_ANALYSIS_CAP) {
      return err(
        'DAILY_CAP',
        'Daily limit reached. Try the sample or come back tomorrow.',
      );
    }
    return ok({ remainingDaily: Math.max(0, env.DAILY_ANALYSIS_CAP - dailyCount) });
  }

  return ok({ remainingDaily: env.DAILY_ANALYSIS_CAP });
}
