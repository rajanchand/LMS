import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { isManager } from '@/lib/permissions';
import { EnrollmentService } from '@/services/enrollment.service';
import { LearningPathService } from '@/services/learning-path.service';
import { CertificateService } from '@/services/certificate.service';
import { ReportService } from '@/services/report.service';
import { getBrandContext } from '@/lib/brand';
import { EnrollmentStatus } from '@/generated/prisma/enums';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Award,
  ArrowRight,
  Users,
  ShieldAlert,
  Flame,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CountUp } from '@/components/ui/count-up';
import { ProgressRing } from '@/components/ui/progress-ring';

function greetingForHour(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default async function LearnerDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const userId = session.user.id;
  const brand = await getBrandContext();

  const [enrollments, userLearningPaths, certificates] = await Promise.all([
    EnrollmentService.getUserEnrollments(userId),
    LearningPathService.getUserLearningPaths(userId),
    CertificateService.getUserCertificates(userId),
  ]);

  const assignedCount = enrollments.length;
  const completedCount = enrollments.filter((e) => e.status === EnrollmentStatus.COMPLETED).length;
  const inProgressCount = enrollments.filter((e) => e.status === EnrollmentStatus.IN_PROGRESS).length;
  const now = new Date();
  const overdueCourses = enrollments.filter(
    (e) => e.status !== EnrollmentStatus.COMPLETED && e.dueDate && new Date(e.dueDate) < now,
  );

  const dueSoon = enrollments
    .filter((e) => {
      if (e.status === EnrollmentStatus.COMPLETED || !e.dueDate) return false;
      const due = new Date(e.dueDate).getTime();
      const days = (due - now.getTime()) / (1000 * 60 * 60 * 24);
      return days >= 0 && days <= 7;
    })
    .slice(0, 3);

  const activeEnrollment = enrollments.find(
    (e) => e.status === EnrollmentStatus.IN_PROGRESS || e.status === EnrollmentStatus.NOT_STARTED,
  );

  const isMgr = isManager(session.user);
  let managerStats: Awaited<ReturnType<typeof ReportService.getManagerTeamStats>> | null = null;
  if (isMgr) {
    managerStats = await ReportService.getManagerTeamStats(userId);
  }

  const completionRate =
    assignedCount > 0 ? Math.round((completedCount / assignedCount) * 100) : 0;
  const firstName = session.user.name.split(' ')[0];
  const greet = greetingForHour(now.getHours());

  return (
    <div className="space-y-10">
      <section className="animate-fade-up flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-3">
          <p className="text-sm font-medium text-[#5b6b7c]">
            {now.toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#0b1f3a] sm:text-4xl">
            {greet}, {firstName}
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5b6b7c]">
            Welcome to {brand.shortName} {brand.productName}. You are{' '}
            <span className="font-semibold text-[#0b1f3a]">{completionRate}%</span> through
            assigned training
            {overdueCourses.length > 0
              ? ` · ${overdueCourses.length} overdue need attention`
              : ' · everything looks on track'}
            .
          </p>
          {completionRate >= 80 && overdueCourses.length === 0 && (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0d9488]">
              <Sparkles className="h-3.5 w-3.5" />
              Strong progress this period — keep it up
            </p>
          )}
        </div>

        <div className="flex items-center gap-6">
          <ProgressRing value={completionRate} label="complete" />
          {activeEnrollment && (
            <div className="w-full max-w-xs space-y-3 border-l-2 border-primary pl-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Continue learning
              </p>
              <p className="font-heading text-lg font-semibold text-[#0b1f3a] line-clamp-2">
                {activeEnrollment.course.title}
              </p>
              <div className="progress-fill-animate">
                <Progress value={activeEnrollment.progress} className="h-1.5 bg-[#e8eef5]" />
              </div>
              <Button
                asChild
                size="sm"
                className="rounded-md bg-primary text-sm font-semibold text-white hover:opacity-90"
              >
                <Link href={`/learn/${activeEnrollment.courseId}`}>
                  Resume · {activeEnrollment.progress}%
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="animate-fade-up-delay-1 grid grid-cols-2 overflow-hidden rounded-lg border border-[#d8dee8] bg-white md:grid-cols-4 md:divide-x md:divide-[#d8dee8]">
        {[
          { label: 'Assigned', value: assignedCount, icon: BookOpen },
          { label: 'In progress', value: inProgressCount, icon: Clock },
          { label: 'Completed', value: completedCount, icon: CheckCircle2 },
          { label: 'Certificates', value: certificates.length, icon: Award },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={`flex items-center gap-3 px-5 py-4 ${i < 2 ? 'border-b border-[#d8dee8] md:border-b-0' : ''}`}
          >
            <stat.icon className="h-4 w-4 shrink-0 text-[var(--success)]" />
            <div>
              <p className="font-heading text-2xl font-semibold tabular-nums text-[#0b1f3a]">
                <CountUp value={stat.value} />
              </p>
              <p className="text-xs font-medium text-[#5b6b7c]">{stat.label}</p>
            </div>
          </div>
        ))}
      </section>

      {dueSoon.length > 0 && (
        <section className="animate-fade-up-delay-2 rounded-lg border border-amber-200/80 bg-amber-50/50 px-4 py-3.5">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-900">
            <Flame className="h-4 w-4 text-amber-600" />
            Due this week
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {dueSoon.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/learn/${c.courseId}`}
                  className="text-sm font-medium text-amber-900 underline-offset-2 hover:underline"
                >
                  {c.course.title}
                  {c.dueDate && (
                    <span className="ml-1.5 text-xs font-normal text-amber-700/80">
                      · {new Date(c.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {overdueCourses.length > 0 && (
        <section className="flex gap-3 rounded-lg border border-red-200 bg-red-50/80 px-4 py-3.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#b42318]" />
          <div className="min-w-0 space-y-2">
            <p className="text-sm font-semibold text-[#7a1a12]">
              {overdueCourses.length} overdue course{overdueCourses.length === 1 ? '' : 's'}
            </p>
            <div className="flex flex-wrap gap-2">
              {overdueCourses.map((c) => (
                <Link
                  key={c.id}
                  href={`/learn/${c.courseId}`}
                  className="text-sm font-medium text-primary underline-offset-2 hover:underline"
                >
                  {c.course.title}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="animate-fade-up-delay-3 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#0b1f3a]">Your courses</h2>
              <p className="text-sm text-[#5b6b7c]">Assigned training for this period</p>
            </div>
            <Link
              href="/my-learning"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#d8dee8] bg-white/60 px-5 py-10 text-center text-sm text-[#5b6b7c]">
              No courses assigned yet. Your manager will add training to your account.
            </p>
          ) : (
            <ul className="divide-y divide-[#e8eef5] overflow-hidden rounded-lg border border-[#d8dee8] bg-white">
              {enrollments.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="hover-lift flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[15px] font-semibold text-[#0b1f3a]">
                        {item.course.title}
                      </h3>
                      {item.course.mandatory && (
                        <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5b6b7c]">
                      {item.dueDate
                        ? `Due ${new Date(item.dueDate).toLocaleDateString()}`
                        : 'Flexible deadline'}
                      {' · '}
                      {item.progress}% complete
                    </p>
                    <div className="progress-fill-animate mt-2 max-w-xs">
                      <Progress value={item.progress} className="h-1 bg-[#eef1f5]" />
                    </div>
                  </div>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="shrink-0 rounded-md border-[#d8dee8] text-sm font-semibold hover:border-primary/40 hover:text-primary"
                  >
                    <Link href={`/learn/${item.courseId}`}>
                      {item.progress === 100 ? 'Review' : item.progress > 0 ? 'Continue' : 'Start'}
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {userLearningPaths.length > 0 && (
            <div className="space-y-4 pt-2">
              <h2 className="font-heading text-xl font-semibold text-[#0b1f3a]">Learning paths</h2>
              <ul className="space-y-3">
                {userLearningPaths.map((lp) => (
                  <li
                    key={lp.id}
                    className="hover-lift flex items-center justify-between gap-4 rounded-lg border border-[#d8dee8] bg-white px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0b1f3a]">{lp.learningPath.title}</p>
                      <p className="text-xs text-[#5b6b7c]">
                        {lp.courses.length} courses in sequence
                      </p>
                    </div>
                    <ProgressRing value={lp.calculatedProgress} size={56} stroke={5} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className="space-y-8">
          {isMgr && managerStats && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--success)]" />
                <h2 className="font-heading text-lg font-semibold text-[#0b1f3a]">Your team</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#d8dee8] bg-white px-4 py-3">
                  <p className="font-heading text-2xl font-semibold text-[var(--success)]">
                    <CountUp value={managerStats.teamCompletionRate} />%
                  </p>
                  <p className="text-xs text-[#5b6b7c]">Team completion</p>
                </div>
                <div className="rounded-lg border border-[#d8dee8] bg-white px-4 py-3">
                  <p className="font-heading text-2xl font-semibold text-primary">
                    <CountUp value={managerStats.overdue} />
                  </p>
                  <p className="text-xs text-[#5b6b7c]">Overdue</p>
                </div>
              </div>
              <ul className="divide-y divide-[#eef1f5] rounded-lg border border-[#d8dee8] bg-white">
                {managerStats.members
                  .slice(0, 5)
                  .map((m: { id: string; name: string; progress: number }) => (
                    <li key={m.id} className="flex items-center justify-between px-4 py-2.5">
                      <Link
                        href={`/admin/employees/${m.id}`}
                        className="truncate text-sm font-medium text-[#0b1f3a] hover:text-primary"
                      >
                        {m.name}
                      </Link>
                      <span className="text-xs font-semibold tabular-nums text-[#5b6b7c]">
                        {m.progress}%
                      </span>
                    </li>
                  ))}
              </ul>
              <Link
                href="/admin/employees"
                className="inline-flex text-sm font-semibold text-primary hover:underline"
              >
                Manage staff
              </Link>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-[#0b1f3a]">Certificates</h2>
              <Link href="/certificates" className="text-sm font-semibold text-primary hover:underline">
                All
              </Link>
            </div>
            {certificates.length === 0 ? (
              <p className="text-sm text-[#5b6b7c]">
                Finish certificate-enabled courses to earn credentials.
              </p>
            ) : (
              <ul className="space-y-2">
                {certificates.slice(0, 4).map((cert) => (
                  <li key={cert.id} className="border-b border-[#eef1f5] pb-2">
                    <p className="text-sm font-medium text-[#0b1f3a]">{cert.course.title}</p>
                    <Link
                      href={`/certificate/verify/${cert.verificationCode}`}
                      className="text-xs font-medium text-[var(--success)] hover:underline"
                    >
                      Verify certificate
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
