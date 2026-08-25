import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-[#c8102e]">404</p>
      <h1 className="text-2xl font-bold text-[#0b1f3a]">Page not found</h1>
      <p className="max-w-sm text-sm text-slate-500">
        This page does not exist or you do not have access to it.
      </p>
      <Button asChild className="rounded-xl bg-[#0b1f3a] text-white hover:bg-[#071628]">
        <Link href="/dashboard">Go to dashboard</Link>
      </Button>
    </div>
  );
}
