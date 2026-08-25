'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  basePath: string;
  query?: Record<string, string | undefined>;
  className?: string;
}

function buildHref(
  basePath: string,
  page: number,
  query?: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value && value !== 'ALL') params.set(key, value);
    }
  }
  params.set('page', String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

const btnClass =
  'inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50';

export function PaginationControls({
  page,
  totalPages,
  total,
  pageSize,
  basePath,
  query,
  className,
}: PaginationControlsProps) {
  if (total <= 0) return null;
  if (totalPages <= 1 && total <= pageSize) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div
      className={cn(
        'flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="text-xs font-medium text-slate-500">
        Showing {from}–{to} of {total.toLocaleString()}
      </p>
      <div className="flex items-center gap-2">
        {page <= 1 ? (
          <span className={cn(btnClass, 'pointer-events-none opacity-40')}>
            <ChevronLeft className="mr-1 h-3.5 w-3.5" />
            Prev
          </span>
        ) : (
          <Link href={buildHref(basePath, page - 1, query)} className={btnClass}>
            <ChevronLeft className="mr-1 h-3.5 w-3.5" />
            Prev
          </Link>
        )}
        <span className="px-2 text-xs font-semibold tabular-nums text-slate-600">
          {page} / {Math.max(totalPages, 1)}
        </span>
        {page >= totalPages ? (
          <span className={cn(btnClass, 'pointer-events-none opacity-40')}>
            Next
            <ChevronRight className="ml-1 h-3.5 w-3.5" />
          </span>
        ) : (
          <Link href={buildHref(basePath, page + 1, query)} className={btnClass}>
            Next
            <ChevronRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
