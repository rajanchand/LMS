import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { AuditService } from '@/services/audit.service';
import { History } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PaginationControls } from '@/components/ui/pagination-controls';

const PAGE_SIZE = 50;

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ entityType?: string; page?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const { entityType, page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  const logsData = await AuditService.getLogs({
    companyId: session.user.companyId,
    entityType,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <History className="h-4 w-4 text-slate-500" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Governance
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Security Audit Logs</h1>
        <p className="text-sm text-muted-foreground">
          Immutable audit record of user, course, compliance, and automation events.
        </p>
      </div>

      <Card className="border shadow-2xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="text-xs">Actor</TableHead>
              <TableHead className="text-xs">Action</TableHead>
              <TableHead className="text-xs hidden sm:table-cell">Entity Type</TableHead>
              <TableHead className="text-xs hidden md:table-cell">Details</TableHead>
              <TableHead className="text-xs text-right">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logsData.logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-xs text-muted-foreground">
                  No audit logs recorded yet.
                </TableCell>
              </TableRow>
            ) : (
              logsData.logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs font-medium">
                    {log.actor
                      ? `${log.actor.firstName} ${log.actor.lastName}`
                      : 'System'}
                  </TableCell>
                  <TableCell className="text-xs">
                    <Badge variant="secondary" className="text-[10px] font-semibold">
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                    {log.entityType}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[220px] truncate hidden md:table-cell">
                    {log.entityId || '—'}
                  </TableCell>
                  <TableCell className="text-xs text-right text-muted-foreground tabular-nums">
                    {new Date(log.createdAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <div className="px-4 pb-4">
          <PaginationControls
            page={currentPage}
            totalPages={logsData.totalPages}
            total={logsData.total}
            pageSize={PAGE_SIZE}
            basePath="/admin/audit-logs"
            query={{ entityType }}
          />
        </div>
      </Card>
    </div>
  );
}
