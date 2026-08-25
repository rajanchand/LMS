import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { canManageCourses } from '@/lib/permissions';
import { CourseService } from '@/services/course.service';
import { CategoryManagerDialog } from '@/components/admin/category-manager-dialog';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  Award,
  Layers,
  Sparkles,
  Users,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PaginationControls } from '@/components/ui/pagination-controls';

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string; status?: string; page?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) redirect('/dashboard');

  const { categoryId, status, page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const PAGE_SIZE = 24;

  const [coursesData, categories] = await Promise.all([
    CourseService.getCourses({
      companyId: session.user.companyId,
      categoryId,
      status: status as any,
      page: currentPage,
      limit: PAGE_SIZE,
    }),
    CourseService.getCategories(session.user.companyId),
  ]);

  const totalCourses = coursesData.total;
  const activeCount = coursesData.courses.filter((c) => c.status === 'ACTIVE').length;
  const mandatoryCount = coursesData.courses.filter((c) => c.mandatory).length;
  const totalEnrollments = coursesData.courses.reduce((acc, c) => acc + (c._count?.enrollments || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
              Course Studio & Curriculum
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Training Course Catalogue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Design interactive video modules, statutory compliance tracks, and verifiable certifications for Rajanodes staff.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <CategoryManagerDialog categories={categories as any} />

          <Button asChild size="sm" className="text-xs font-semibold rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white shadow-xs">
            <Link href="/admin/courses/new">
              <Plus className="h-3.5 w-3.5 mr-1" /> Create New Course
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">Total Curriculums</span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">{totalCourses}</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">{categories.length} Categories</span>
        </Card>

        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">Published Live</span>
          <span className="text-2xl font-bold text-emerald-600 mt-1 block">{activeCount}</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">Available for enrolment</span>
        </Card>

        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">Mandatory Tracks</span>
          <span className="text-2xl font-bold text-rose-600 mt-1 block">{mandatoryCount}</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">Compliance tracked</span>
        </Card>

        <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">Active Learners</span>
          <span className="text-2xl font-bold text-[#0b1f3a] mt-1 block">{totalEnrollments}</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">Total seat enrolments</span>
        </Card>
      </div>

      {/* Courses Grid */}
      {coursesData.courses.length === 0 ? (
        <Card className="border border-dashed border-slate-200 p-12 text-center bg-white rounded-lg">
          <BookOpen className="h-12 w-12 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-base text-slate-900">No courses created yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click "Create New Course" to build your organization's first training module.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {coursesData.courses.map((course) => (
            <Card
              key={course.id}
              className="border border-slate-200/90 shadow-2xs hover:shadow-md bg-white rounded-lg transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 pb-3">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <Badge
                    className={`text-[10px] font-bold ${
                      course.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {course.status === 'ACTIVE' ? '● Published' : '○ Draft'}
                  </Badge>

                  <div className="flex items-center gap-1.5">
                    {course.mandatory && (
                      <Badge className="text-[10px] font-bold bg-rose-50 text-rose-700 border-rose-200">
                        Mandatory
                      </Badge>
                    )}
                    {course.certificateEnabled && (
                      <Badge className="text-[10px] font-bold bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1">
                        <Award className="h-2.5 w-2.5" /> Cert
                      </Badge>
                    )}
                  </div>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-wider text-[#c8102e] block mb-1">
                  {course.category?.name || 'General Training'}
                </span>

                <h3 className="text-base font-bold text-slate-900 line-clamp-1">{course.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                  {course.description || 'Enterprise workplace training curriculum.'}
                </p>
              </div>

              <div className="p-5 pt-0 space-y-3.5">
                <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 font-medium">
                  <span className="flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-[#0b1f3a]" /> {course._count?.modules || 0} Modules
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" /> {course._count?.enrollments || 0} Enrolled
                  </span>
                  <span>{course.passPercentage}% Pass</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button asChild size="sm" className="w-full h-9 rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs shadow-xs">
                    <Link href={`/admin/courses/${course.id}/edit`}>
                      <Edit className="h-3.5 w-3.5 mr-1.5" /> Studio Editor
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="h-9 px-3 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs">
                    <Link href={`/learn/${course.id}`} target="_blank" title="Preview as Learner">
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PaginationControls
        page={currentPage}
        totalPages={coursesData.totalPages}
        total={coursesData.total}
        pageSize={PAGE_SIZE}
        basePath="/admin/courses"
        query={{ categoryId, status }}
      />
    </div>
  );
}
