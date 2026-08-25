import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { EnrollmentService } from '@/services/enrollment.service';
import { EnrollmentStatus } from '@/generated/prisma/enums';
import { BookOpen, CheckCircle2, Clock, Play, ArrowRight, ShieldCheck, Filter } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default async function MyLearningPage() {
  const session = await auth();
  if (!session?.user) return null;

  const enrollments = await EnrollmentService.getUserEnrollments(session.user.id);

  const active = enrollments.filter((e) => e.status === EnrollmentStatus.IN_PROGRESS || e.status === EnrollmentStatus.NOT_STARTED);
  const completed = enrollments.filter((e) => e.status === EnrollmentStatus.COMPLETED);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          My Assigned Courses
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Complete mandatory statutory training and develop your core skill proficiencies.
        </p>
      </div>

      <Tabs defaultValue="all" className="w-full space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3 bg-slate-100/80 p-1 rounded-lg border border-slate-200/80">
          <TabsTrigger value="all" className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs">
            All ({enrollments.length})
          </TabsTrigger>
          <TabsTrigger value="active" className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs">
            In Progress ({active.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs">
            Completed ({completed.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <CourseGrid enrollments={enrollments} />
        </TabsContent>
        <TabsContent value="active">
          <CourseGrid enrollments={active} />
        </TabsContent>
        <TabsContent value="completed">
          <CourseGrid enrollments={completed} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CourseGrid({ enrollments }: { enrollments: any[] }) {
  if (enrollments.length === 0) {
    return (
      <Card className="border border-dashed border-slate-200 p-12 text-center bg-white rounded-lg">
        <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-3" />
        <h3 className="font-bold text-sm text-slate-800">No courses found in this category</h3>
        <p className="text-xs text-slate-500 mt-1">Check other categories or explore your learning paths.</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {enrollments.map((item) => {
        const isOverdue =
          item.status !== EnrollmentStatus.COMPLETED && item.dueDate && new Date(item.dueDate) < new Date();

        return (
          <Card key={item.id} className="border border-slate-200/90 shadow-2xs hover:shadow-md bg-white rounded-lg transition-all flex flex-col justify-between overflow-hidden">
            <div className="p-5 pb-3">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <Badge
                  className={`text-[10px] font-bold ${
                    item.course.mandatory
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {item.course.mandatory ? 'Mandatory' : 'Optional'}
                </Badge>
                {isOverdue && (
                  <Badge className="text-[10px] font-bold bg-rose-500 text-white">
                    Overdue
                  </Badge>
                )}
                {item.status === EnrollmentStatus.COMPLETED && (
                  <Badge className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border-emerald-200">
                    Completed
                  </Badge>
                )}
              </div>

              <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{item.course.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                {item.course.description || 'Comprehensive company training curriculum.'}
              </p>
            </div>

            <div className="p-5 pt-0 space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px] font-medium">Course Progress</span>
                  <span className="font-bold text-slate-900">{item.progress}%</span>
                </div>
                <Progress value={item.progress} className="h-1.5 bg-slate-100" />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                <span className="font-medium">{item.course.modules?.length || 0} Modules</span>
                {item.dueDate && <span>Due {new Date(item.dueDate).toLocaleDateString()}</span>}
              </div>

              <Button asChild className="w-full h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs">
                <Link href={`/learn/${item.courseId}`}>
                  {item.status === EnrollmentStatus.COMPLETED ? 'Review Course' : 'Continue Learning'}
                </Link>
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
