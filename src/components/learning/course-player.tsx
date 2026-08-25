'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileText,
  Video,
  Award,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  HelpCircle,
  ExternalLink,
  Lock,
  ArrowRight,
  ShieldCheck,
  Check,
  Play,
  RotateCcw,
  FileType,
  FileSpreadsheet,
  Download,
  Link2,
  Maximize2,
  FileCode,
  CheckSquare,
} from 'lucide-react';
import { completeLessonAction } from '@/actions/enrollment.actions';
import { formatDuration } from '@/lib/duration';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

interface CoursePlayerProps {
  course: any;
  enrollment: any;
  initialProgressMap: Record<string, { completed: boolean; watchProgress: number }>;
  certificate?: any;
  userId: string;
}

export function CoursePlayer({
  course,
  enrollment,
  initialProgressMap,
  certificate,
  userId,
}: CoursePlayerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [progressMap, setProgressMap] = useState(initialProgressMap);

  // Flatten all lessons in order
  const allLessons = course.modules?.flatMap((m: any) =>
    m.lessons.map((l: any) => ({ ...l, moduleTitle: m.title }))
  ) || [];

  // Find first uncompleted lesson, or default to first
  const firstUnfinished = allLessons.find((l: any) => !progressMap[l.id]?.completed);
  const [currentLessonId, setCurrentLessonId] = useState<string>(
    firstUnfinished ? firstUnfinished.id : allLessons[0]?.id || ''
  );

  const currentLessonIndex = allLessons.findIndex((l: any) => l.id === currentLessonId);
  const currentLesson = allLessons[currentLessonIndex] || allLessons[0];

  const [videoProgress, setVideoProgress] = useState(
    progressMap[currentLesson?.id]?.watchProgress || 0
  );
  const [pdfPage, setPdfPage] = useState(1);

  const isCurrentCompleted = !!progressMap[currentLesson?.id]?.completed;

  // Calculate overall completed count
  const completedCount = allLessons.filter((l: any) => progressMap[l.id]?.completed).length;
  const overallPercentage =
    allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  const handleToggleComplete = async (completedStatus = true) => {
    if (!currentLesson) return;

    startTransition(async () => {
      const res = await completeLessonAction({
        lessonId: currentLesson.id,
        courseId: course.id,
        completed: completedStatus,
        watchProgress: completedStatus ? 100 : videoProgress,
      });

      if (res.success) {
        setProgressMap((prev) => ({
          ...prev,
          [currentLesson.id]: {
            completed: completedStatus,
            watchProgress: completedStatus ? 100 : videoProgress,
          },
        }));

        if (completedStatus) {
          toast.success('Lesson marked as completed! 🎉');
          // Navigate to next lesson if available
          if (currentLessonIndex < allLessons.length - 1) {
            const nextLesson = allLessons[currentLessonIndex + 1];
            setCurrentLessonId(nextLesson.id);
            setVideoProgress(progressMap[nextLesson.id]?.watchProgress || 0);
            setPdfPage(1);
          }
        }
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update progress');
      }
    });
  };

  const handleSelectLesson = (lessonId: string) => {
    setCurrentLessonId(lessonId);
    setVideoProgress(progressMap[lessonId]?.watchProgress || 0);
    setPdfPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/90 bg-white p-5 rounded-lg border shadow-2xs">
        <div>
          <Link
            href="/my-learning"
            className="inline-flex items-center gap-1 text-xs text-indigo-600 font-semibold hover:text-indigo-800 mb-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Back to My Courses
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">{course.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Course Completion</span>
            <p className="text-sm font-bold text-slate-900">{overallPercentage}%</p>
          </div>
          <Progress value={overallPercentage} className="h-2 w-32 bg-slate-100" />
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Active Lesson Content */}
        <div className="lg:col-span-2 space-y-6">
          {currentLesson ? (
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border-indigo-100">
                      {currentLesson.moduleTitle}
                    </Badge>
                    <span className="text-[11px] text-slate-400 font-medium">
                      ⏱️ {formatDuration(currentLesson.duration)}
                    </span>
                  </div>

                  {isCurrentCompleted && (
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-bold flex items-center gap-1">
                      <Check className="h-3 w-3" /> Completed
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg font-bold text-slate-900 mt-2">{currentLesson.title}</CardTitle>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {/* 🎬 Video Lesson Type */}
                {currentLesson.type === 'VIDEO' && (
                  <div className="space-y-4">
                    <div className="aspect-video w-full rounded-lg bg-slate-900 flex flex-col items-center justify-center text-white relative shadow-inner p-6 text-center overflow-hidden">
                      <div className="h-16 w-16 rounded-lg bg-indigo-600 flex items-center justify-center mb-3 shadow-lg cursor-pointer hover:scale-105 transition-transform">
                        <Play className="h-7 w-7 text-white fill-white ml-0.5" />
                      </div>
                      <p className="font-bold text-sm">Interactive Video Training Stream</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-md">
                        {currentLesson.title} • {formatDuration(currentLesson.duration)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 p-4 bg-slate-50/60 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700">Video Watch Simulation</span>
                        <span className="font-bold text-indigo-600">{videoProgress}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={videoProgress}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setVideoProgress(val);
                          if (val === 100 && !isCurrentCompleted) {
                            handleToggleComplete(true);
                          }
                        }}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                      <p className="text-[11px] text-slate-400 font-medium">
                        Drag slider or stream to 100% to automatically mark this video lesson as completed.
                      </p>
                    </div>
                  </div>
                )}

                {/* 📄 PDF / Slide Deck Lesson Type */}
                {currentLesson.type === 'PDF' && (
                  <div className="space-y-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 flex flex-col items-center justify-center text-center space-y-4">
                      <div className="h-16 w-16 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shadow-xs">
                        <FileType className="h-8 w-8" />
                      </div>
                      <div className="max-w-md">
                        <h4 className="font-bold text-sm text-slate-900">{currentLesson.title} (PDF Slide Deck)</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Official training slide deck and presentation documentation.
                        </p>
                      </div>

                      {/* Interactive Slide Viewer Simulation */}
                      <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 p-6 shadow-sm text-left space-y-3">
                        <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                          <span className="font-bold text-indigo-600">Slide {pdfPage} of 8</span>
                          <span className="text-slate-400">PDF Reader Preview</span>
                        </div>
                        <h5 className="font-bold text-xs text-slate-800">
                          {pdfPage === 1 && 'Introduction & Statutory Training Scope'}
                          {pdfPage === 2 && 'Core Principles & Operational Architecture'}
                          {pdfPage === 3 && 'Risk Mitigation & Protocols'}
                          {pdfPage === 4 && 'Standard Operating Procedures'}
                          {pdfPage >= 5 && `Advanced Execution Guidelines (Section ${pdfPage})`}
                        </h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Review this slide carefully. Ensure you understand all guidelines and compliance checklists before proceeding to the knowledge assessment.
                        </p>

                        <div className="flex items-center justify-between pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={pdfPage <= 1}
                            onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                            className="h-7 text-xs rounded-lg"
                          >
                            Previous Slide
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={pdfPage >= 8}
                            onClick={() => {
                              const next = Math.min(8, pdfPage + 1);
                              setPdfPage(next);
                              if (next === 8 && !isCurrentCompleted) {
                                handleToggleComplete(true);
                              }
                            }}
                            className="h-7 text-xs rounded-lg text-indigo-600"
                          >
                            Next Slide →
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toast.success('Downloading presentation slide deck...')}
                          className="rounded-xl text-xs font-semibold"
                        >
                          <Download className="h-3.5 w-3.5 mr-1.5 text-rose-600" /> Download PDF Slide Deck
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 📁 Document / Handbook Lesson Type */}
                {currentLesson.type === 'DOCUMENT' && (
                  <div className="space-y-4">
                    <div className="rounded-lg border border-teal-200/80 bg-teal-50/40 p-6 flex flex-col items-center justify-center text-center space-y-3">
                      <div className="h-16 w-16 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shadow-xs">
                        <FileSpreadsheet className="h-8 w-8" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{currentLesson.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Attached training document, policy guide, and reference workbook.
                        </p>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => toast.success('Downloading training handbook...')}
                        className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-xs"
                      >
                        <Download className="h-3.5 w-3.5 mr-1.5" /> Download Attached Document (.docx)
                      </Button>
                    </div>
                  </div>
                )}

                {/* 🔗 External Lab Lesson Type */}
                {currentLesson.type === 'EXTERNAL_LINK' && (
                  <div className="space-y-4">
                    <div className="rounded-lg border border-purple-200 bg-purple-50/40 p-6 flex flex-col items-center justify-center text-center space-y-3">
                      <div className="h-16 w-16 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shadow-xs">
                        <Link2 className="h-8 w-8" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{currentLesson.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Interactive hands-on sandbox lab and external cloud training simulation.
                        </p>
                      </div>

                      <Button
                        size="sm"
                        asChild
                        className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-xs"
                      >
                        <a
                          href={currentLesson.content?.externalUrl || 'https://example.com'}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Launch Interactive Lab <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
                        </a>
                      </Button>
                    </div>
                  </div>
                )}

                {/* 📝 Text / Interactive Reading Guide Lesson Type */}
                {currentLesson.type === 'TEXT' && (
                  <div className="prose prose-sm max-w-none space-y-4 text-slate-700 leading-relaxed">
                    <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 mb-4">
                      <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1">
                        Key Learning Objectives
                      </h4>
                      <p className="text-xs text-indigo-800 leading-relaxed">
                        Read this training section carefully. The concepts covered here are required for statutory compliance and assessment questions.
                      </p>
                    </div>

                    <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                      <p>
                        Welcome to <strong className="text-slate-900">{currentLesson.title}</strong>. Operating effectively requires thorough familiarity with documented best practices, data protection safeguards, and standard procedures.
                      </p>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                        <p className="font-bold text-slate-900">Standard Operating Protocol Checklist:</p>
                        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                          <li>Adhere strictly to corporate compliance, encryption guidelines, and access controls.</li>
                          <li>Report any security anomalies, physical hazards, or ethical concerns immediately to your supervisor.</li>
                          <li>Review updated regulatory policies prior to submitting annual audit verification.</li>
                        </ul>
                      </div>
                      <p className="pt-2 text-slate-500">
                        {currentLesson.content?.text ||
                          'Please review and acknowledge your comprehension of the guidelines described in this module.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation & Complete Button */}
                <div className="flex items-center justify-between pt-6 border-t border-slate-100 gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentLessonIndex === 0}
                    onClick={() => handleSelectLesson(allLessons[currentLessonIndex - 1]?.id)}
                    className="rounded-xl text-xs border-slate-200"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                  </Button>

                  <Button
                    onClick={() => handleToggleComplete(!isCurrentCompleted)}
                    disabled={isPending}
                    className={`rounded-xl font-semibold text-xs shadow-xs ${
                      isCurrentCompleted
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {isCurrentCompleted ? (
                      <>
                        <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" /> Completed (Click to Undo)
                      </>
                    ) : (
                      <>Mark as Complete & Next →</>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentLessonIndex === allLessons.length - 1}
                    onClick={() => handleSelectLesson(allLessons[currentLessonIndex + 1]?.id)}
                    className="rounded-xl text-xs border-slate-200"
                  >
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-8 text-center bg-white rounded-lg border">
              <p className="text-xs text-slate-500">No lessons available for this course yet.</p>
            </Card>
          )}

          {/* Quiz Launcher Card if Course has Quizzes */}
          {course.quizzes && course.quizzes.length > 0 && (
            <Card className="border border-indigo-100 shadow-2xs bg-indigo-50/30 rounded-lg overflow-hidden">
              <CardHeader className="p-5 pb-3 border-b border-indigo-100/60 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-indigo-600" />
                    <CardTitle className="text-sm font-bold text-slate-900">Course Assessment & Knowledge Check</CardTitle>
                  </div>
                  <Badge className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-100 font-bold">
                    Pass required: {course.quizzes[0].passPercentage}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Verify your mastery of the materials covered in this course. You have up to{' '}
                  <strong className="text-slate-900 font-bold">{course.quizzes[0].maxAttempts || 3} attempts</strong> to achieve the passing score.
                </p>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500 font-medium">
                    {course.quizzes[0].questions?.length || 0} Questions • Max {course.quizzes[0].timeLimit || 20} Minutes
                  </span>
                  <Button asChild className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs">
                    <Link href={`/quiz/${course.quizzes[0].id}`}>
                      Take Assessment <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Certificate Award Banner if Earned */}
          {certificate && (
            <Card className="border border-emerald-200 bg-emerald-50/70 p-5 rounded-lg flex items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-emerald-900">
                    Official Certificate of Completion Awarded!
                  </h4>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Credential #{certificate.certificateNumber}
                  </p>
                </div>
              </div>
              <Button asChild size="sm" className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs">
                <Link href={`/certificate/verify/${certificate.verificationCode}`}>
                  View Certificate <ExternalLink className="h-3.5 w-3.5 ml-1" />
                </Link>
              </Button>
            </Card>
          )}
        </div>

        {/* Right 1 Col: Course Syllabus & Module Tree */}
        <div className="space-y-4">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
            <CardHeader className="p-4 border-b border-slate-100 bg-slate-50/60">
              <CardTitle className="text-xs font-bold text-slate-900 flex items-center justify-between uppercase tracking-wider">
                <span>Course Syllabus</span>
                <span className="text-[11px] text-slate-500 font-semibold lowercase">
                  {completedCount}/{allLessons.length} done
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[520px]">
                <div className="divide-y divide-slate-100">
                  {course.modules?.map((module: any, mIdx: number) => (
                    <div key={module.id} className="p-3.5">
                      <div className="font-bold text-[11px] text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <span className="text-indigo-600 font-bold">Module {mIdx + 1}:</span>
                        <span>{module.title}</span>
                      </div>

                      <div className="space-y-1">
                        {module.lessons?.map((lesson: any) => {
                          const isDone = !!progressMap[lesson.id]?.completed;
                          const isSelected = lesson.id === currentLessonId;

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => handleSelectLesson(lesson.id)}
                              className={`flex w-full items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-100'
                                  : 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                ) : (
                                  <Circle className="h-4 w-4 text-slate-300 shrink-0" />
                                )}
                                <span className="truncate">{lesson.title}</span>
                              </div>

                              <span className="text-[10px] text-slate-400 font-medium shrink-0">
                                {lesson.type === 'VIDEO' && 'Video'}
                                {lesson.type === 'PDF' && 'PDF'}
                                {lesson.type === 'DOCUMENT' && 'Doc'}
                                {lesson.type === 'EXTERNAL_LINK' && 'Lab'}
                                {lesson.type === 'TEXT' && 'Text'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
