import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { LearningPathService } from '@/services/learning-path.service';
import { enrollInLearningPathAction } from '@/actions/learning-path.actions';
import { Route, CheckCircle2, BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export default async function LearningPathsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [allPaths, userPaths] = await Promise.all([
    LearningPathService.getLearningPaths(session.user.companyId),
    LearningPathService.getUserLearningPaths(session.user.id),
  ]);

  const enrolledMap = new Map(userPaths.map((p) => [p.learningPathId, p]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Structured Learning Paths</h1>
        <p className="text-sm text-muted-foreground">
          Sequential multi-course learning curriculums designed for employee development and onboarding.
        </p>
      </div>

      {allPaths.length === 0 ? (
        <Card className="border border-dashed p-12 text-center">
          <Route className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
          <h3 className="font-semibold text-base">No learning paths configured yet</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Learning paths will appear here once published by company administrators.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {allPaths.map((lp) => {
            const userProgress = enrolledMap.get(lp.id);
            const isEnrolled = !!userProgress;

            return (
              <Card key={lp.id} className="border shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between">
                <CardHeader className="p-6 pb-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="outline" className="text-xs flex items-center gap-1">
                      <Route className="h-3 w-3 text-primary" /> {lp.courses.length} Courses
                    </Badge>
                    {isEnrolled && (
                      <Badge variant="secondary" className="text-xs">
                        Enrolled • {userProgress.calculatedProgress}%
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg font-bold">{lp.title}</CardTitle>
                  <CardDescription className="text-xs line-clamp-2 mt-1">
                    {lp.description || 'Structured progressive training path.'}
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6 pt-0 space-y-4">
                  {/* Course list preview */}
                  <div className="rounded-lg border bg-muted/20 p-3 space-y-2 text-xs">
                    <span className="font-semibold text-muted-foreground uppercase text-[10px] tracking-wider block">
                      Curriculum Progression
                    </span>
                    <ol className="list-decimal pl-4 space-y-1 text-muted-foreground">
                      {lp.courses.map((c) => (
                        <li key={c.id} className="truncate">
                          {c.course.title}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {isEnrolled && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Overall Path Completion</span>
                        <span className="font-semibold text-foreground">
                          {userProgress.calculatedProgress}%
                        </span>
                      </div>
                      <Progress value={userProgress.calculatedProgress} className="h-2" />
                    </div>
                  )}

                  <div className="pt-2">
                    {isEnrolled ? (
                      <Button asChild className="w-full font-semibold shadow-xs">
                        <Link href="/my-learning">
                          Continue Learning Path <ArrowRight className="h-4 w-4 ml-1.5" />
                        </Link>
                      </Button>
                    ) : (
                      <form
                        action={async () => {
                          'use server';
                          await enrollInLearningPathAction(lp.id);
                        }}
                      >
                        <Button type="submit" variant="default" className="w-full font-semibold shadow-xs">
                          Enroll in Path
                        </Button>
                      </form>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
