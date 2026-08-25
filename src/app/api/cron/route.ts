import { NextResponse } from 'next/server';
import { CronRunner } from '@/lib/cron-runner';

function extractCronSecret(req: Request): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  const headerSecret = req.headers.get('x-cron-secret');
  if (headerSecret) {
    return headerSecret.trim();
  }

  // Fallback for backwards compatibility
  const { searchParams } = new URL(req.url);
  return searchParams.get('secret');
}

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const provided = extractCronSecret(req);
  if (!provided || provided !== cronSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const results = await CronRunner.runScheduledChecks();
  return NextResponse.json({ success: true, ...results });
}
