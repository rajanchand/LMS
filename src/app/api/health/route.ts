import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redisPing } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  let dbOk = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }

  const redisOk = await redisPing();
  const healthy = dbOk;

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'degraded',
      db: dbOk ? 'up' : 'down',
      redis: redisOk ? 'up' : process.env.REDIS_URL ? 'down' : 'not_configured',
      time: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 },
  );
}
