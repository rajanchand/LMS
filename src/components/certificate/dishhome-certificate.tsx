'use client';

import React from 'react';
import Link from 'next/link';
import {
  Award,
  ShieldCheck,
  Printer,
  Download,
  ArrowLeft,
  Tv,
  Radio,
  Wifi,
  Sparkles,
  QrCode,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface RajanodesCertificateProps {
  cert: {
    id: string;
    certificateNumber: string;
    verificationCode: string;
    issuedAt: string | Date;
    expiresAt?: string | Date | null;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      jobTitle?: string | null;
      department?: { name: string } | null;
    };
    course: {
      title: string;
      description?: string | null;
      category?: { name: string } | null;
    };
    company: {
      name: string;
      slug?: string;
    };
  };
}

export function RajanodesCertificate({ cert }: RajanodesCertificateProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    window.print();
    toast.success('Certificate download dialog opened!');
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 py-8 px-4 flex flex-col items-center justify-center font-sans antialiased">
      {/* Top Header Controls (Hidden during print) */}
      <div className="max-w-4xl w-full flex items-center justify-between mb-6 no-print">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-red-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Rajanodes LMS
        </Link>

        <div className="flex items-center gap-3">
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold flex items-center gap-1.5 px-3 py-1 text-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Rajanodes Official Registry Verified
          </Badge>

          <Button
            onClick={handlePrint}
            size="sm"
            variant="outline"
            className="rounded-xl border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 mr-1.5 text-red-600" /> Print Certificate
          </Button>

          <Button
            onClick={handleDownload}
            size="sm"
            className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 mr-1.5" /> Download PDF
          </Button>
        </div>
      </div>

      {/* Official Rajanodes Technologies Certificate Frame */}
      <div className="certificate-frame max-w-4xl w-full bg-white border-8 border-double border-[#0b1f3a] rounded-lg shadow-sm p-8 sm:p-14 relative overflow-hidden text-center select-none">
        {/* Decorative Watermark & Security Border */}
        <div className="absolute inset-0 bg-[radial-gradient(#c8102e_0.5px,transparent_0.5px)] [background-size:24px_24px] opacity-5 pointer-events-none" />
        
        {/* Outer Rajanodes Crimson Corner Accents */}
        <div className="absolute top-0 left-0 w-24 h-24 border-t-8 border-l-8 border-[#c8102e] rounded-tl-2xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-24 h-24 border-t-8 border-r-8 border-[#c8102e] rounded-tr-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 border-b-8 border-l-8 border-[#c8102e] rounded-bl-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-24 h-24 border-b-8 border-r-8 border-[#c8102e] rounded-br-2xl pointer-events-none" />

        {/* Corporate Header */}
        <div className="relative z-10 space-y-2">
          {/* Rajanodes Logo Header */}
          <div className="flex items-center justify-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-[#c8102e] to-[#991b1b] text-white flex items-center justify-center shadow-md">
              <Tv className="h-6 w-6" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-xl tracking-tight text-[#0b1f3a]">Rajano</span>
                <span className="font-semibold text-xl tracking-tight text-[#c8102e]">des</span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.2 rounded bg-red-50 text-red-700 border border-red-200">
                  Academy
                </span>
              </div>
              <p className="text-[11px] font-bold text-slate-500 tracking-wide uppercase">
                Rajanodes Technologies
              </p>
            </div>
          </div>

          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest pt-1">
            DTH SATELLITE • FIBERNET INTERNET • IPTV DIGITAL BROADCASTING
          </div>

          {/* Golden Ribbon Divider */}
          <div className="flex items-center justify-center gap-3 my-4">
            <div className="h-[2px] w-24 bg-gradient-to-r from-transparent to-[#f59e0b]" />
            <div className="h-3 w-3 rotate-45 bg-[#f59e0b] shadow-2xs" />
            <div className="h-[2px] w-24 bg-gradient-to-l from-transparent to-[#f59e0b]" />
          </div>

          <h1 className="text-2xl sm:text-4xl font-serif font-semibold tracking-tight text-[#0b1f3a] uppercase">
            Certificate of Professional Competence
          </h1>
          <p className="text-xs font-semibold text-[#c8102e] uppercase tracking-widest">
            दिस मिडिया नेटवर्क लिमिटेड • व्यावसायिक योग्यता प्रमाणपत्र
          </p>

          <p className="text-xs text-slate-500 uppercase tracking-widest pt-4">
            This is proudly awarded to
          </p>

          {/* Recipient Full Name */}
          <div className="my-5">
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#0b1f3a] border-b-2 border-[#c8102e]/40 pb-2 max-w-lg mx-auto">
              {cert.user.firstName} {cert.user.lastName}
            </h2>
            <p className="text-xs font-semibold text-slate-600 mt-2">
              {cert.user.jobTitle || 'Network & Operations Specialist'} • {cert.user.department?.name || 'Rajanodes Operations'}
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            For successfully demonstrating technical mastery, regulatory compliance, and meeting the operational accreditation standards in
          </p>

          {/* Course Name Banner */}
          <div className="my-6 p-4 rounded-lg bg-gradient-to-r from-red-50 via-slate-50 to-blue-50 border border-slate-200/90 max-w-xl mx-auto shadow-2xs">
            <h3 className="text-base sm:text-lg font-bold text-[#0b1f3a]">{cert.course.title}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Standard Training Curriculum • Rajanodes Technologies Enterprise LMS
            </p>
          </div>

          {/* Golden Seal & Official Signatures */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 mt-6 border-t border-slate-200 items-end">
            {/* Left Signatory */}
            <div className="text-center space-y-1">
              <div className="h-10 flex items-end justify-center">
                <span className="font-serif italic text-base text-slate-800 font-bold">S. Adhikari</span>
              </div>
              <div className="border-t border-slate-300 pt-1">
                <p className="font-bold text-xs text-slate-900 leading-tight">Head of Talent & HR</p>
                <p className="text-[10px] text-slate-500">Rajanodes Technologies</p>
              </div>
            </div>

            {/* Center: Official Hologram Emblem Seal */}
            <div className="flex flex-col items-center justify-center">
              <div className="h-20 w-20 rounded-full border-4 border-dashed border-[#f59e0b] bg-gradient-to-br from-[#fffbeb] to-[#fef3c7] p-1 flex flex-col items-center justify-center shadow-md text-center">
                <Award className="h-6 w-6 text-[#d97706]" />
                <span className="text-[8px] font-semibold text-[#92400e] uppercase tracking-tighter leading-tight mt-0.5">
                  RT SEAL
                </span>
                <span className="text-[7px] text-[#b45309] font-bold">NEPAL</span>
              </div>
              <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
                VERIFIED AUTHENTIC
              </span>
            </div>

            {/* Right Signatory */}
            <div className="text-center space-y-1">
              <div className="h-10 flex items-end justify-center">
                <span className="font-serif italic text-base text-slate-800 font-bold">K. R. Dahal</span>
              </div>
              <div className="border-t border-slate-300 pt-1">
                <p className="font-bold text-xs text-slate-900 leading-tight">Chief Executive Officer</p>
                <p className="text-[10px] text-slate-500">Rajanodes Technologies</p>
              </div>
            </div>
          </div>

          {/* Certificate Verification Footer */}
          <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 font-mono gap-2">
            <div>
              <span>REGISTRY NO: </span>
              <strong className="text-slate-900">{cert.certificateNumber}</strong>
            </div>
            <div>
              <span>ISSUED: </span>
              <strong className="text-slate-900">{new Date(cert.issuedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
            </div>
            <div>
              <span>SECURITY CODE: </span>
              <strong className="text-[#c8102e]">{cert.verificationCode}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
