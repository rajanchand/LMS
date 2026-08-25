'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { loginAction } from '@/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Mail, Loader2 } from 'lucide-react';

export function LoginForm({
  companyName,
  shortName,
  productName,
  tagline,
  showDemoLogins,
  primaryColor,
  secondaryColor,
}: {
  companyName: string;
  shortName: string;
  productName: string;
  tagline: string;
  showDemoLogins: boolean;
  primaryColor: string;
  secondaryColor: string;
}) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);
    formData.append('redirectTo', callbackUrl);

    try {
      const res = await loginAction(formData);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      if (!message.includes('NEXT_REDIRECT')) {
        setError('Login failed. Please check your credentials.');
        setLoading(false);
      }
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <section
        className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between"
        style={{ background: secondaryColor }}
      >
        <Image
          src="/images/rajanodes-hero.jpg"
          alt={companyName}
          fill
          priority
          className="object-cover opacity-50"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${secondaryColor}, ${secondaryColor}cc, ${secondaryColor}59)`,
          }}
        />

        <div className="relative z-10 p-10 xl:p-14">
          <div className="font-heading text-2xl font-semibold tracking-tight text-white">
            {shortName}
          </div>
          <p className="mt-1 text-sm font-medium text-white/65">
            {productName} · {companyName}
          </p>
        </div>

        <div className="relative z-10 space-y-4 p-10 xl:p-14">
          <h1 className="font-heading max-w-md text-4xl font-semibold leading-tight tracking-tight text-white">
            {tagline}
          </h1>
          <p className="max-w-sm text-base leading-relaxed text-white/70">
            Official learning portal for {companyName} — courses, compliance, and verified
            certificates.
          </p>
        </div>
      </section>

      <section className="flex flex-col justify-center bg-[#f7f8fb] px-6 py-12 sm:px-10 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <div className="font-heading text-xl font-semibold" style={{ color: secondaryColor }}>
              {shortName}
            </div>
            <p className="text-sm text-[#5b6b7c]">{productName}</p>
          </div>

          <div className="space-y-2">
            <h2
              className="font-heading text-3xl font-semibold tracking-tight"
              style={{ color: secondaryColor }}
            >
              Sign in
            </h2>
            <p className="text-[15px] text-[#5b6b7c]">
              Use your {companyName} work email and password.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-[#152033]">
                Work email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a97a8]" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-md border-[#d8dee8] bg-white pl-10 text-[15px] shadow-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium text-[#152033]">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a97a8]" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-md border-[#d8dee8] bg-white pl-10 text-[15px] shadow-none"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-11 w-full rounded-md text-[15px] font-semibold text-white shadow-none"
              style={{ background: primaryColor }}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                `Sign in to ${shortName}`
              )}
            </Button>
          </form>

          {showDemoLogins && (
            <div className="mt-10 border-t border-[#d8dee8] pt-6">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-[#8a97a8]">
                Dev quick fill
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['alex@rajanodes.com', 'Admin123!', 'Admin'],
                  ['supervisor.cs@rajanodes.com', 'Admin123!', 'CS HOD'],
                  ['supervisor.noc@rajanodes.com', 'Admin123!', 'NOC'],
                  ['anita.cs@rajanodes.com', 'Employee123!', 'Staff'],
                ].map(([mail, pass, label]) => (
                  <button
                    key={mail}
                    type="button"
                    onClick={() => handleQuickLogin(mail, pass)}
                    className="rounded-md border border-[#d8dee8] bg-white px-3 py-2 text-left text-sm text-[#152033] transition-colors hover:border-primary/40"
                  >
                    <span className="font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-10 text-center text-xs text-[#8a97a8]">
            © {new Date().getFullYear()} {companyName}
          </p>
        </div>
      </section>
    </div>
  );
}
