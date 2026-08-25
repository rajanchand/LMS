import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { ReportService } from '@/services/report.service';
import { AutomationService } from '@/services/automation.service';
import { prisma } from '@/lib/prisma';
import {
  Users,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Award,
  Zap,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminAnalyticsCharts } from '@/components/charts/admin-analytics-charts';

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) {
    redirect('/dashboard');
  }

  const companyId = session.user.companyId;

  // Fetch KPI data, department breakdown, recent automation logs
  const [kpis, deptStats, recentRuns, recentOverdue] = await Promise.all([
    ReportService.getAdminDashboardKPIs(companyId),
    ReportService.getDepartmentComplianceStats(companyId),
    AutomationService.getExecutionLogs(companyId, 5),
    prisma.courseEnrollment.findMany({
      where: {
        user: { companyId },
        status: { not: 'COMPLETED' },
        dueDate: { lt: new Date() },
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, department: true } },
        course: { select: { title: true } },
      },
      take: 4,
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full">
              Management Portal
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Enterprise Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time workforce compliance, course curriculum performance, and automation engine monitoring.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button asChild size="sm" variant="outline" className="text-xs font-semibold rounded-xl bg-white border-slate-200 hover:bg-slate-50 shadow-2xs">
            <Link href="/admin/courses/new">
              <Plus className="h-3.5 w-3.5 mr-1 text-indigo-600" /> New Course
            </Link>
          </Button>
          <Button asChild size="sm" className="text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
            <Link href="/admin/automations">
              <Zap className="h-3.5 w-3.5 mr-1" /> Automation Engine
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-5 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Employees
            </span>
            <div className="h-8 w-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalEmployees}</div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Active staff across 5 departments</p>
        </Card>

        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-5 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Compliance Rate
            </span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{kpis.complianceRate}%</div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Statutory requirements met</p>
        </Card>

        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-5 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Overdue Training
            </span>
            <div className="h-8 w-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{kpis.overdueEnrollments}</div>
          <p className="text-[11px] text-rose-600 mt-1 font-medium">Requires supervisor action</p>
        </Card>

        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-5 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Automations Run
            </span>
            <div className="h-8 w-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Zap className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-600 mt-1">{kpis.recentAutomations}</div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Auto-assigned workflows</p>
        </Card>
      </div>

      {/* Analytics Charts */}
      <AdminAnalyticsCharts
        deptStats={deptStats}
        completionRate={kpis.completionRate}
        complianceRate={kpis.complianceRate}
      />

      {/* Bottom Grids: Overdue List & Recent Automations Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overdue Training List */}
        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
          <div className="p-5 pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                <span>Overdue Compliance Action Required</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Staff with passed training deadlines</p>
            </div>
            <Button variant="ghost" size="sm" asChild className="h-7 text-xs text-indigo-600 hover:text-indigo-800 font-semibold">
              <Link href="/admin/compliance">View Hub</Link>
            </Button>
          </div>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 text-xs">
              {recentOverdue.length === 0 ? (
                <p className="p-6 text-center text-slate-400">No overdue courses! All staff are compliant. 🚀</p>
              ) : (
                recentOverdue.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                    <div className="truncate">
                      <p className="font-semibold text-slate-900 truncate">
                        {item.user.firstName} {item.user.lastName} <span className="text-slate-400 font-normal">({item.user.department?.name || 'General'})</span>
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.course.title}</p>
                    </div>
                    <Badge className="text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                      Overdue
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Live Automations Feed */}
        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
          <div className="p-5 pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <span>Live Automation Engine Activity</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Recent event-triggered workflows</p>
            </div>
            <Button variant="ghost" size="sm" asChild className="h-7 text-xs text-indigo-600 hover:text-indigo-800 font-semibold">
              <Link href="/admin/automations">All Logs</Link>
            </Button>
          </div>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 text-xs">
              {recentRuns.length === 0 ? (
                <p className="p-6 text-center text-slate-400">No automation runs recorded yet.</p>
              ) : (
                recentRuns.map((run) => (
                  <div key={run.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                    <div className="truncate">
                      <p className="font-semibold text-slate-900 truncate">{run.automation.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Trigger: {run.triggerEvent.replace(/_/g, ' ')} • User:{' '}
                        {run.user ? `${run.user.firstName} ${run.user.lastName}` : 'System'}
                      </p>
                    </div>
                    <Badge
                      className={`text-[10px] font-bold shrink-0 ${
                        run.status === 'SUCCESS'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {run.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
