import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { CertificateService } from '@/services/certificate.service';
import { Award, ExternalLink, ShieldCheck, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default async function AdminCertificatesPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const certificates = await CertificateService.getCompanyCertificates(session.user.companyId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Issued Certificates & Accreditations
          </h1>
          <p className="text-sm text-muted-foreground">
            View all official certificates awarded to company employees and verify cryptographic credentials.
          </p>
        </div>
      </div>

      <Card className="border shadow-2xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="text-xs">Cert #</TableHead>
              <TableHead className="text-xs">Recipient</TableHead>
              <TableHead className="text-xs">Course Name</TableHead>
              <TableHead className="text-xs">Date Issued</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs text-right">Verification</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {certificates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">
                  No certificates have been issued yet.
                </TableCell>
              </TableRow>
            ) : (
              certificates.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-xs font-semibold py-3.5">
                    {c.certificateNumber}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {c.user.firstName} {c.user.lastName} ({c.user.department?.name || 'General'})
                  </TableCell>
                  <TableCell className="text-xs">{c.course.title}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(c.issuedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-600 bg-emerald-50">
                      Active
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="ghost" className="h-7 text-xs">
                      <Link href={`/certificate/verify/${c.verificationCode}`} target="_blank">
                        <ExternalLink className="h-3.5 w-3.5 mr-1" /> Verify
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
