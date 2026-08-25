import Redis from 'ioredis';

declare global {
  // eslint-disable-next-line no-var
  var __lmsRedis: Redis | null | undefined;
}

function createRedis(): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  try {
    const client = new Redis(url, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: true,
    });
    client.on('error', (err) => {
      console.error('[redis]', err.message);
    });
    return client;
  } catch (err) {
    console.error('[redis] failed to init', err);
    return null;
  }
}

export function getRedis(): Redis | null {
  if (global.__lmsRedis === undefined) {
    global.__lmsRedis = createRedis();
  }
  return global.__lmsRedis;
}

export async function redisPing(): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return false;
  try {
    if (redis.status !== 'ready') {
      await redis.connect();
    }
    const pong = await redis.ping();
    return pong === 'PONG';
  } catch {
    return false;
  }
}
