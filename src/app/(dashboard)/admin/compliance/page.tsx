import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { ReportService } from '@/services/report.service';
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Building2,
  Users,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';

export default async function ComplianceHubPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const companyId = session.user.companyId;

  const [deptStats, employeeList] = await Promise.all([
    ReportService.getDepartmentComplianceStats(companyId),
    ReportService.getEmployeeComplianceList(companyId),
  ]);

  const compliantCount = employeeList.filter((e) => e.status === 'COMPLIANT').length;
  const atRiskCount = employeeList.filter((e) => e.status === 'AT_RISK').length;
  const nonCompliantCount = employeeList.filter((e) => e.status === 'NON_COMPLIANT').length;
  const totalEmployees = employeeList.length;

  const overallComplianceRate =
    totalEmployees > 0 ? Math.round((compliantCount / totalEmployees) * 100) : 100;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Compliance & Regulatory Hub</h1>
        <p className="text-sm text-muted-foreground">
          Monitor mandatory workplace training compliance, overdue actions, and risk escalation.
        </p>
      </div>

      {/* Compliance Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border shadow-2xs">
          <CardHeader className="pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Overall Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{overallComplianceRate}%</div>
            <Progress value={overallComplianceRate} className="h-1.5 mt-2" />
          </CardContent>
        </Card>

        <Card className="border shadow-2xs">
          <CardHeader className="pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Compliant Staff
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{compliantCount}</div>
            <p className="text-xs text-muted-foreground mt-1">All requirements met</p>
          </CardContent>
        </Card>

        <Card className="border shadow-2xs">
          <CardHeader className="pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              At Risk (Due in 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{atRiskCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Approaching deadline</p>
          </CardContent>
        </Card>

        <Card className="border shadow-2xs">
          <CardHeader className="pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Non-Compliant (Overdue)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{nonCompliantCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Action required</p>
          </CardContent>
        </Card>
      </div>

      {/* Department Breakdown Table */}
      <Card className="border shadow-2xs overflow-hidden">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-sm font-bold">Department Compliance Overview</CardTitle>
          <CardDescription className="text-xs">
            Regulatory status and completion metrics broken down by department.
          </CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="text-xs">Department</TableHead>
              <TableHead className="text-xs">Staff Count</TableHead>
              <TableHead className="text-xs">Courses Assigned</TableHead>
              <TableHead className="text-xs">Completed</TableHead>
              <TableHead className="text-xs">Overdue</TableHead>
              <TableHead className="text-xs text-right">Compliance Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deptStats.map((dept) => (
              <TableRow key={dept.id}>
                <TableCell className="font-semibold text-xs py-3.5">{dept.name}</TableCell>
                <TableCell className="text-xs">{dept.employeeCount}</TableCell>
                <TableCell className="text-xs">{dept.totalEnrollments}</TableCell>
                <TableCell className="text-xs text-emerald-600 font-medium">{dept.completed}</TableCell>
                <TableCell className="text-xs text-destructive font-medium">{dept.overdue}</TableCell>
                <TableCell className="text-right">
                  <Badge
                    variant={dept.complianceRate >= 80 ? 'outline' : 'destructive'}
                    className={`text-xs font-bold ${
                      dept.complianceRate >= 80 ? 'text-emerald-600 border-emerald-600 bg-emerald-50' : ''
                    }`}
                  >
                    {dept.complianceRate}%
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Employee Compliance Roster */}
      <Card className="border shadow-2xs overflow-hidden">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-sm font-bold">Employee Compliance Status Roster</CardTitle>
          <CardDescription className="text-xs">Individual compliance audit list</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="text-xs">Employee</TableHead>
              <TableHead className="text-xs">Department</TableHead>
              <TableHead className="text-xs">Manager</TableHead>
              <TableHead className="text-xs">Completed</TableHead>
              <TableHead className="text-xs">Overdue</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employeeList.map((emp) => (
              <TableRow key={emp.id}>
                <TableCell className="py-3">
                  <div>
                    <p className="font-semibold text-xs text-foreground">{emp.name}</p>
                    <p className="text-[11px] text-muted-foreground">{emp.email}</p>
                  </div>
                </TableCell>
                <TableCell className="text-xs">{emp.department}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{emp.manager}</TableCell>
                <TableCell className="text-xs">
                  {emp.completed} / {emp.totalCourses}
                </TableCell>
                <TableCell className="text-xs">
                  {emp.overdue > 0 ? (
                    <span className="text-destructive font-bold">{emp.overdue} overdue</span>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      emp.status === 'COMPLIANT'
                        ? 'default'
                        : emp.status === 'AT_RISK'
                        ? 'secondary'
                        : 'destructive'
                    }
                    className={`text-[10px] ${
                      emp.status === 'COMPLIANT' ? 'bg-emerald-600 hover:bg-emerald-700' : ''
                    }`}
                  >
                    {emp.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="ghost" className="h-7 text-xs">
                    <Link href={`/admin/employees/${emp.id}`}>View Profile</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
