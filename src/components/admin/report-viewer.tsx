'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  Users,
  BookOpen,
  HelpCircle,
  Award,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface ReportViewerProps {
  enrollments: any[];
  deptStats: any[];
  quizAttempts: any[];
  certificates: any[];
}

export function ReportViewer({
  enrollments,
  deptStats,
  quizAttempts,
  certificates,
}: ReportViewerProps) {
  const [activeTab, setActiveTab] = useState('enrollments');

  const exportToCsv = (filename: string, rows: Record<string, any>[]) => {
    if (!rows.length) {
      toast.error('No data available to export');
      return;
    }

    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        headers
          .map((h) => {
            const val = row[h] ?? '';
            return `"${String(val).replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${filename}.csv`);
  };

  const handleExportCurrent = () => {
    if (activeTab === 'enrollments') {
      const data = enrollments.map((e) => ({
        Employee: `${e.user.firstName} ${e.user.lastName}`,
        Email: e.user.email,
        Department: e.user.department?.name || 'Unassigned',
        Course: e.course.title,
        Status: e.status,
        Progress: `${e.progress}%`,
        AssignedDate: new Date(e.assignedAt).toLocaleDateString(),
        DueDate: e.dueDate ? new Date(e.dueDate).toLocaleDateString() : 'N/A',
      }));
      exportToCsv('employee_training_report', data);
    } else if (activeTab === 'departments') {
      const data = deptStats.map((d) => ({
        Department: d.name,
        EmployeeCount: d.employeeCount,
        TotalEnrollments: d.totalEnrollments,
        Completed: d.completed,
        Overdue: d.overdue,
        ComplianceRate: `${d.complianceRate}%`,
      }));
      exportToCsv('department_compliance_report', data);
    } else if (activeTab === 'quizzes') {
      const data = quizAttempts.map((q) => ({
        Employee: `${q.user.firstName} ${q.user.lastName}`,
        Email: q.user.email,
        Quiz: q.quiz.title,
        Score: `${q.score}%`,
        Passed: q.passed ? 'YES' : 'NO',
        Date: new Date(q.startedAt).toLocaleDateString(),
      }));
      exportToCsv('quiz_performance_report', data);
    } else if (activeTab === 'certificates') {
      const data = certificates.map((c) => ({
        CertificateNumber: c.certificateNumber,
        Employee: `${c.user.firstName} ${c.user.lastName}`,
        Email: c.user.email,
        Course: c.course.title,
        IssueDate: new Date(c.issuedAt).toLocaleDateString(),
        VerificationCode: c.verificationCode,
      }));
      exportToCsv('certificates_report', data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Enterprise Reporting & Exports
          </h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive audit datasets, assessment performance, and CSV exports.
          </p>
        </div>

        <Button onClick={handleExportCurrent} size="sm" className="text-xs font-semibold shadow-xs">
          <Download className="h-3.5 w-3.5 mr-1.5" /> Export CSV Report
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-2xl grid-cols-4">
          <TabsTrigger value="enrollments" className="text-xs font-semibold">
            <BookOpen className="h-3.5 w-3.5 mr-1" /> Training ({enrollments.length})
          </TabsTrigger>
          <TabsTrigger value="departments" className="text-xs font-semibold">
            <Users className="h-3.5 w-3.5 mr-1" /> Departments ({deptStats.length})
          </TabsTrigger>
          <TabsTrigger value="quizzes" className="text-xs font-semibold">
            <HelpCircle className="h-3.5 w-3.5 mr-1" /> Quizzes ({quizAttempts.length})
          </TabsTrigger>
          <TabsTrigger value="certificates" className="text-xs font-semibold">
            <Award className="h-3.5 w-3.5 mr-1" /> Certificates ({certificates.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Training Enrollments */}
        <TabsContent value="enrollments">
          <Card className="border shadow-2xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Employee</TableHead>
                  <TableHead className="text-xs">Department</TableHead>
                  <TableHead className="text-xs">Course</TableHead>
                  <TableHead className="text-xs">Progress</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs text-right">Assigned Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.map((enr) => (
                  <TableRow key={enr.id}>
                    <TableCell className="font-semibold text-xs py-3">
                      {enr.user.firstName} {enr.user.lastName}
                    </TableCell>
                    <TableCell className="text-xs">{enr.user.department?.name || '—'}</TableCell>
                    <TableCell className="text-xs">{enr.course.title}</TableCell>
                    <TableCell className="text-xs font-bold">{enr.progress}%</TableCell>
                    <TableCell>
                      <Badge
                        variant={enr.status === 'COMPLETED' ? 'default' : 'secondary'}
                        className={`text-[10px] ${
                          enr.status === 'COMPLETED' ? 'bg-emerald-600' : ''
                        }`}
                      >
                        {enr.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground text-right">
                      {new Date(enr.assignedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Tab 2: Department Compliance */}
        <TabsContent value="departments">
          <Card className="border shadow-2xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Department</TableHead>
                  <TableHead className="text-xs">Staff</TableHead>
                  <TableHead className="text-xs">Enrollments</TableHead>
                  <TableHead className="text-xs">Completed</TableHead>
                  <TableHead className="text-xs">Overdue</TableHead>
                  <TableHead className="text-xs text-right">Compliance Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deptStats.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-semibold text-xs py-3">{d.name}</TableCell>
                    <TableCell className="text-xs">{d.employeeCount}</TableCell>
                    <TableCell className="text-xs">{d.totalEnrollments}</TableCell>
                    <TableCell className="text-xs text-emerald-600 font-semibold">{d.completed}</TableCell>
                    <TableCell className="text-xs text-destructive font-semibold">{d.overdue}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="text-xs font-bold text-emerald-600 border-emerald-600 bg-emerald-50">
                        {d.complianceRate}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Tab 3: Quiz Attempts */}
        <TabsContent value="quizzes">
          <Card className="border shadow-2xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Employee</TableHead>
                  <TableHead className="text-xs">Assessment</TableHead>
                  <TableHead className="text-xs">Score</TableHead>
                  <TableHead className="text-xs">Result</TableHead>
                  <TableHead className="text-xs text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quizAttempts.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-semibold text-xs py-3">
                      {q.user.firstName} {q.user.lastName}
                    </TableCell>
                    <TableCell className="text-xs">{q.quiz.title}</TableCell>
                    <TableCell className="text-xs font-bold">{q.score}%</TableCell>
                    <TableCell>
                      <Badge variant={q.passed ? 'default' : 'destructive'} className="text-[10px]">
                        {q.passed ? 'Passed' : 'Failed'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground text-right">
                      {new Date(q.startedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Tab 4: Certificates */}
        <TabsContent value="certificates">
          <Card className="border shadow-2xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Cert #</TableHead>
                  <TableHead className="text-xs">Recipient</TableHead>
                  <TableHead className="text-xs">Course</TableHead>
                  <TableHead className="text-xs">Issue Date</TableHead>
                  <TableHead className="text-xs text-right">Verification Code</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {certificates.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs font-semibold py-3">
                      {c.certificateNumber}
                    </TableCell>
                    <TableCell className="text-xs">
                      {c.user.firstName} {c.user.lastName}
                    </TableCell>
                    <TableCell className="text-xs">{c.course.title}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(c.issuedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground text-right">
                      {c.verificationCode}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
