'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AdminChartsProps {
  deptStats: Array<{
    name: string;
    completed: number;
    overdue: number;
    complianceRate: number;
  }>;
  completionRate: number;
  complianceRate: number;
}

export function AdminAnalyticsCharts({
  deptStats,
  completionRate,
  complianceRate,
}: AdminChartsProps) {
  const monthlyCompletionsData = [
    { month: 'Apr', completions: 18 },
    { month: 'May', completions: 25 },
    { month: 'Jun', completions: 34 },
    { month: 'Jul', completions: 42 },
    { month: 'Aug', completions: 56 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Department Compliance Bar Chart */}
      <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
        <CardHeader className="p-5 pb-2 border-b border-slate-100">
          <CardTitle className="text-sm font-bold text-slate-900">Department Compliance Rate (%)</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Mandatory training adherence across company departments
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" fontSize={11} tickLine={false} stroke="#64748b" />
                <YAxis domain={[0, 100]} fontSize={11} tickLine={false} stroke="#64748b" />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Compliance Rate']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                />
                <Bar dataKey="complianceRate" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Training Completions Trend */}
      <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
        <CardHeader className="p-5 pb-2 border-b border-slate-100">
          <CardTitle className="text-sm font-bold text-slate-900">Monthly Course Completions</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Growth in employee certifications over past 5 months
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyCompletionsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" fontSize={11} tickLine={false} stroke="#64748b" />
                <YAxis fontSize={11} tickLine={false} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="completions"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
