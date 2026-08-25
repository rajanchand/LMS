import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { CertificateService } from '@/services/certificate.service';
import { Award, CheckCircle2, Download, ExternalLink, Calendar, ShieldCheck, Sparkles, Tv } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default async function CertificatesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const certificates = await CertificateService.getUserCertificates(session.user.id);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          My Rajanodes Accreditations
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Official Rajanodes Technologies certifications and technical competence credentials awarded to your profile.
        </p>
      </div>

      {certificates.length === 0 ? (
        <Card className="border border-dashed border-slate-200 p-12 text-center bg-white rounded-lg">
          <Award className="h-12 w-12 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-base text-slate-900">No certificates earned yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Complete certificate-enabled Rajanodes courses and pass their final assessments to receive official accredited certificates.
          </p>
          <Button asChild className="mt-4 rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs" variant="outline">
            <Link href="/my-learning">Explore Assigned Courses</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <Card key={cert.id} className="border border-slate-200/90 shadow-2xs hover:shadow-md bg-white rounded-lg transition-all overflow-hidden flex flex-col justify-between">
              <div className="h-2.5 bg-gradient-to-r from-[#c8102e] via-[#f59e0b] to-[#0b1f3a]" />
              <div className="p-5 pb-3">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <Badge className="text-[10px] font-bold bg-red-50 text-red-700 border-red-200 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-[#c8102e]" />
                    Rajanodes Verified
                  </Badge>
                  <span className="text-[11px] text-slate-400 font-mono font-medium">
                    {cert.certificateNumber}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{cert.course.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Issued by Rajanodes Technologies, Nepal
                </p>
              </div>

              <div className="p-5 pt-0 space-y-3.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5 font-medium">
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span>Issue Date:</span>
                    <span className="font-semibold text-slate-900">
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {cert.expiresAt && (
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>Expires:</span>
                      <span className="font-semibold text-slate-900">
                        {new Date(cert.expiresAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <Button asChild size="sm" className="w-full h-9 rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs shadow-xs">
                  <Link href={`/certificate/verify/${cert.verificationCode}`}>
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> View Official Certificate
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
