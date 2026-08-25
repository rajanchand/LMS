'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center px-4">
      <h2 className="text-xl font-bold text-slate-900">Something went wrong</h2>
      <p className="max-w-md text-sm text-slate-500">
        {error.message || 'An unexpected error occurred while loading this page.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button onClick={reset} className="rounded-xl bg-[#c8102e] text-white hover:bg-[#c8102e]">
          Try again
        </Button>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
