import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CertificateService } from '@/services/certificate.service';
import { Award, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RajanodesCertificate } from '@/components/certificate/rajanodes-certificate';

export default async function CertificateVerifyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cert = await CertificateService.verifyCertificate(id);

  if (!cert) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full p-8 text-center border border-slate-200 shadow-lg bg-white rounded-lg">
          <Award className="h-12 w-12 text-red-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">Certificate Not Found</h2>
          <p className="text-xs text-slate-500 mt-2">
            The certificate verification code "{id}" could not be validated in the Rajanodes Technologies registry.
          </p>
          <Button asChild className="mt-6 rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold">
            <Link href="/login">Return to Rajanodes Portal</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return <RajanodesCertificate cert={cert as any} />;
}
