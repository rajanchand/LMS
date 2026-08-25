import React, { Suspense } from 'react';
import { getPublicBrand } from '@/lib/public-brand';
import { LoginForm } from '@/components/auth/login-form';

export default async function LoginPage() {
  const brand = await getPublicBrand();

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f7f8fb] text-sm text-[#5b6b7c]">
          Loading…
        </div>
      }
    >
      <LoginForm
        companyName={brand.companyName}
        shortName={brand.settings.shortName}
        productName={brand.settings.productName}
        tagline={brand.settings.tagline}
        showDemoLogins={
          brand.settings.showDemoLogins || process.env.NODE_ENV !== 'production'
        }
        primaryColor={brand.settings.primaryColor}
        secondaryColor={brand.settings.secondaryColor}
      />
    </Suspense>
  );
}
