'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Layers,
  Plus,
  Trash2,
  Video,
  FileText,
  HelpCircle,
  GripVertical,
  CheckCircle2,
  Clock,
  Sparkles,
  Award,
  Loader2,
  Eye,
  Settings,
  Users,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  Check,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  FileType,
  FileCode,
  Upload,
  Link2,
  FileCheck,
  Calendar,
} from 'lucide-react';
import { LessonType, QuestionType, Difficulty, CourseStatus } from '@/generated/prisma/enums';
import {
  updateCourseAction,
  addModuleAction,
  deleteModuleAction,
  addLessonAction,
  deleteLessonAction,
} from '@/actions/course.actions';
import {
  createQuizAction,
  addQuestionAction,
  deleteQuestionAction,
} from '@/actions/quiz.actions';
import { durationToMinutes, minutesToBestUnit, formatDuration, DurationUnit } from '@/lib/duration';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';

interface CourseBuilderProps {
  course: any;
  categories?: any[];
}

export function CourseBuilder({ course, categories = [] }: CourseBuilderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Settings State
  const initialDuration = minutesToBestUnit(course.estimatedDuration);
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description || '');
  const [categoryId, setCategoryId] = useState(course.categoryId || (categories[0]?.id ?? ''));
  const [difficulty, setDifficulty] = useState<Difficulty>(course.difficulty || Difficulty.BEGINNER);
  const [durationValue, setDurationValue] = useState(initialDuration.value);
  const [durationUnit, setDurationUnit] = useState<DurationUnit>(initialDuration.unit);
  const [mandatory, setMandatory] = useState(course.mandatory ?? false);
  const [certificateEnabled, setCertificateEnabled] = useState(course.certificateEnabled ?? true);
  const [passPercentage, setPassPercentage] = useState(course.passPercentage || 70);
  const [dueInDays, setDueInDays] = useState(course.dueInDays || 14);
  const [status, setStatus] = useState<CourseStatus>(course.status || CourseStatus.DRAFT);

  // Module Modal State
  const [moduleModalOpen, setModuleModalOpen] = useState(false);
  const [moduleTitle, setModuleTitle] = useState('');

  // Lesson Modal State
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<LessonType>(LessonType.TEXT);
  const [lessonDurationVal, setLessonDurationVal] = useState(15);
  const [lessonDurationUnit, setLessonDurationUnit] = useState<DurationUnit>('MINUTES');
  const [lessonTextContent, setLessonTextContent] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonPdfUrl, setLessonPdfUrl] = useState('');
  const [lessonDocUrl, setLessonDocUrl] = useState('');
  const [lessonDocName, setLessonDocName] = useState('');
  const [lessonExternalUrl, setLessonExternalUrl] = useState('');

  // Quiz Modal State
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizTitle, setQuizTitle] = useState(course.quizzes?.[0]?.title || `${course.title} Final Assessment`);
  const [quizPass, setQuizPass] = useState(course.quizzes?.[0]?.passPercentage || passPercentage || 70);

  // Question Modal State
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [qText, setQText] = useState('');
  const [qType, setQType] = useState<QuestionType>(QuestionType.SINGLE_CHOICE);
  const [qPoints, setQPoints] = useState(1);
  const [qExplanation, setQExplanation] = useState('');
  const [qOptions, setQOptions] = useState([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
  ]);

  const activeQuiz = course.quizzes?.[0] || course.quiz;

  // Handlers
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedMinutes = durationToMinutes(durationValue, durationUnit);

    startTransition(async () => {
      const res = await updateCourseAction(course.id, {
        title,
        description,
        categoryId,
        difficulty,
        estimatedDuration: calculatedMinutes,
        mandatory,
        certificateEnabled,
        passPercentage,
        dueInDays,
        status,
      });

      if (res.success) {
        toast.success('Course settings updated successfully!');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update course');
      }
    });
  };

  const handleTogglePublish = async () => {
    const nextStatus = status === CourseStatus.ACTIVE ? CourseStatus.DRAFT : CourseStatus.ACTIVE;
    startTransition(async () => {
      const res = await updateCourseAction(course.id, { status: nextStatus });
      if (res.success) {
        setStatus(nextStatus);
        toast.success(nextStatus === CourseStatus.ACTIVE ? 'Course published live to learners!' : 'Course reverted to draft mode.');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update status');
      }
    });
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleTitle.trim()) return;

    startTransition(async () => {
      const res = await addModuleAction({
        courseId: course.id,
        title: moduleTitle,
      });

      if (res.success) {
        toast.success(`Module "${moduleTitle}" added!`);
        setModuleModalOpen(false);
        setModuleTitle('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create module');
      }
    });
  };

  const handleDeleteModule = async (moduleId: string, name: string) => {
    if (!confirm(`Delete module "${name}" and its lessons?`)) return;

    startTransition(async () => {
      const res = await deleteModuleAction(moduleId, course.id);
      if (res.success) {
        toast.success('Module deleted');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to delete module');
      }
    });
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim() || !selectedModuleId) return;

    const calculatedLessonMinutes = durationToMinutes(lessonDurationVal, lessonDurationUnit);

    let contentData: any = {};
    if (lessonType === LessonType.VIDEO) {
      contentData = { videoUrl: lessonVideoUrl || 'https://www.w3schools.com/html/mov_bbb.mp4' };
    } else if (lessonType === LessonType.PDF) {
      contentData = { pdfUrl: lessonPdfUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', pageCount: 12 };
    } else if (lessonType === LessonType.DOCUMENT) {
      contentData = { docUrl: lessonDocUrl || 'https://example.com/handbook.docx', fileName: lessonDocName || 'Course_Guide.docx' };
    } else if (lessonType === LessonType.EXTERNAL_LINK) {
      contentData = { externalUrl: lessonExternalUrl || 'https://example.com/lab' };
    } else {
      contentData = { text: lessonTextContent };
    }

    startTransition(async () => {
      const res = await addLessonAction({
        moduleId: selectedModuleId,
        courseId: course.id,
        title: lessonTitle,
        type: lessonType,
        duration: calculatedLessonMinutes,
        content: contentData,
      });

      if (res.success) {
        toast.success(`Lesson "${lessonTitle}" created!`);
        setLessonModalOpen(false);
        setLessonTitle('');
        setLessonTextContent('');
        setLessonVideoUrl('');
        setLessonPdfUrl('');
        setLessonDocUrl('');
        setLessonDocName('');
        setLessonExternalUrl('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create lesson');
      }
    });
  };

  const handleDeleteLesson = async (lessonId: string) => {
    startTransition(async () => {
      const res = await deleteLessonAction(lessonId, course.id);
      if (res.success) {
        toast.success('Lesson removed');
        router.refresh();
      }
    });
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createQuizAction({
        courseId: course.id,
        title: quizTitle,
        passPercentage: quizPass,
      });

      if (res.success) {
        toast.success('Course assessment attached!');
        setQuizModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create quiz');
      }
    });
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz?.id || !qText.trim()) return;

    let optionsToSave = qOptions;
    if (qType === QuestionType.TRUE_FALSE) {
      optionsToSave = [
        { text: 'True', isCorrect: qOptions[0]?.isCorrect ?? true },
        { text: 'False', isCorrect: !(qOptions[0]?.isCorrect ?? true) },
      ];
    } else if (qType === QuestionType.SHORT_ANSWER) {
      optionsToSave = [{ text: qExplanation || 'Model Answer & Rubric', isCorrect: true }];
    }

    startTransition(async () => {
      const res = await addQuestionAction({
        quizId: activeQuiz.id,
        courseId: course.id,
        text: qText,
        type: qType,
        points: qPoints,
        options: optionsToSave.filter((o) => o.text.trim().length > 0),
      });

      if (res.success) {
        toast.success('Question added to assessment bank!');
        setQuestionModalOpen(false);
        setQText('');
        setQExplanation('');
        setQOptions([
          { text: '', isCorrect: true },
          { text: '', isCorrect: false },
        ]);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to add question');
      }
    });
  };

  const handleDeleteQuestion = async (questionId: string) => {
    startTransition(async () => {
      const res = await deleteQuestionAction(questionId, course.id);
      if (res.success) {
        toast.success('Question removed');
        router.refresh();
      }
    });
  };

  const totalLessons = course.modules?.reduce((acc: number, m: any) => acc + (m.lessons?.length || 0), 0) || 0;
  const enrollments = course.enrollments || [];
  const completedLearners = enrollments.filter((e: any) => e.status === 'COMPLETED').length;
  const courseCompletionRate = enrollments.length > 0 ? Math.round((completedLearners / enrollments.length) * 100) : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Studio Header Card */}
      <div className="rounded-lg border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                className={`text-[10px] font-bold ${
                  status === CourseStatus.ACTIVE
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {status === CourseStatus.ACTIVE ? '● Published Live' : '○ Draft Mode'}
              </Badge>

              {mandatory && (
                <Badge className="text-[10px] font-bold bg-rose-50 text-rose-700 border-rose-200">
                  Mandatory Compliance
                </Badge>
              )}

              {certificateEnabled && (
                <Badge className="text-[10px] font-bold bg-purple-50 text-purple-700 border-purple-200 flex items-center gap-1">
                  <Award className="h-3 w-3" /> Accredited Cert
                </Badge>
              )}

              <Badge className="text-[10px] font-semibold bg-slate-100 text-slate-700 border-slate-200 flex items-center gap-1">
                <Clock className="h-3 w-3 text-indigo-600" />
                {formatDuration(course.estimatedDuration)}
              </Badge>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              {description || 'Curate interactive video lessons, text guides, PDF documents, and assessments.'}
            </p>
          </div>

          {/* Quick Studio Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="text-xs font-semibold rounded-xl border-slate-200 bg-white hover:bg-slate-50 shadow-2xs"
            >
              <Link href={`/learn/${course.id}`} target="_blank">
                <Eye className="h-3.5 w-3.5 mr-1.5 text-indigo-600" /> Preview as Learner
              </Link>
            </Button>

            <Button
              size="sm"
              onClick={handleTogglePublish}
              disabled={isPending}
              className={`text-xs font-semibold rounded-xl text-white shadow-xs transition-colors ${
                status === CourseStatus.ACTIVE
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {status === CourseStatus.ACTIVE ? 'Unpublish to Draft' : 'Publish Live'}
            </Button>
          </div>
        </div>

        {/* Quick Studio Metric Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 mt-5 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Syllabus</span>
            <span className="text-base font-bold text-slate-900">
              {course.modules?.length || 0} Modules • {totalLessons} Lessons
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Enrolled Learners</span>
            <span className="text-base font-bold text-slate-900">{enrollments.length} Employees</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Completion Rate</span>
            <span className="text-base font-bold text-emerald-600">{courseCompletionRate}%</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Passing Threshold</span>
            <span className="text-base font-bold text-indigo-600">{passPercentage}% Required</span>
          </div>
        </div>
      </div>

      {/* Main Studio Tabs */}
      <Tabs defaultValue="curriculum" className="space-y-6">
        <TabsList className="grid w-full max-w-xl grid-cols-4 bg-slate-100/80 p-1 rounded-lg border border-slate-200/80">
          <TabsTrigger
            value="curriculum"
            className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
          >
            <Layers className="h-3.5 w-3.5 mr-1 text-indigo-600" /> Syllabus ({course.modules?.length || 0})
          </TabsTrigger>
          <TabsTrigger
            value="quiz"
            className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
          >
            <HelpCircle className="h-3.5 w-3.5 mr-1 text-amber-500" /> Quiz ({activeQuiz?.questions?.length || 0})
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
          >
            <Settings className="h-3.5 w-3.5 mr-1 text-slate-500" /> Settings
          </TabsTrigger>
          <TabsTrigger
            value="learners"
            className="rounded-xl text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
          >
            <Users className="h-3.5 w-3.5 mr-1 text-blue-600" /> Learners ({enrollments.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: CURRICULUM SYLLABUS BUILDER */}
        <TabsContent value="curriculum" className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Curriculum Syllabus Structure</h2>
              <p className="text-xs text-slate-500">
                Organize video streams, PDF slide decks, text guides, and documents into chapters.
              </p>
            </div>

            <Dialog open={moduleModalOpen} onOpenChange={setModuleModalOpen}>
              <DialogTrigger
                render={
                  <Button size="sm" className="text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Module
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md rounded-lg bg-white">
                <DialogHeader>
                  <DialogTitle>Add Course Module</DialogTitle>
                  <DialogDescription className="text-xs">
                    A module acts as a thematic chapter grouping related lessons.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateModule} className="space-y-3 py-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Module Title *</Label>
                    <Input
                      placeholder="e.g. Chapter 1: Foundations & Architecture"
                      value={moduleTitle}
                      onChange={(e) => setModuleTitle(e.target.value)}
                      className="rounded-xl text-xs"
                      required
                    />
                  </div>
                  <DialogFooter className="pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setModuleModalOpen(false)} className="rounded-xl">
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-indigo-600 text-white font-semibold">
                      {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                      Create Module
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Modules List */}
          {course.modules?.length === 0 ? (
            <Card className="border border-dashed border-slate-200 p-12 text-center bg-white rounded-lg">
              <Layers className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <h3 className="font-bold text-sm text-slate-800">No curriculum modules created</h3>
              <p className="text-xs text-slate-500 mt-1">
                Click "+ Add Module" to start adding multimedia lessons, PDFs, and documents.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {course.modules?.map((mod: any, mIdx: number) => (
                <Card key={mod.id} className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
                  <div className="bg-slate-50/70 p-4.5 flex items-center justify-between border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                        {mIdx + 1}
                      </span>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900">{mod.title}</h3>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {mod.lessons?.length || 0} Lessons
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedModuleId(mod.id);
                          setLessonModalOpen(true);
                        }}
                        className="h-8 text-xs font-semibold rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-indigo-600"
                      >
                        <Plus className="h-3 w-3 mr-1" /> Add Lesson / Upload
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDeleteModule(mod.id, mod.title)}
                        className="h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Lessons list */}
                  <div className="divide-y divide-slate-100 p-2">
                    {mod.lessons?.length === 0 ? (
                      <p className="text-xs text-slate-400 p-5 text-center font-medium">
                        No lessons added yet. Click "+ Add Lesson / Upload" above.
                      </p>
                    ) : (
                      mod.lessons?.map((lesson: any) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between p-3.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
                              {lesson.type === 'VIDEO' && <Video className="h-4 w-4 text-sky-600" />}
                              {lesson.type === 'PDF' && <FileType className="h-4 w-4 text-rose-600" />}
                              {lesson.type === 'DOCUMENT' && <FileSpreadsheet className="h-4 w-4 text-teal-600" />}
                              {lesson.type === 'EXTERNAL_LINK' && <Link2 className="h-4 w-4 text-purple-600" />}
                              {lesson.type === 'TEXT' && <FileText className="h-4 w-4 text-amber-600" />}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">{lesson.title}</p>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium mt-0.5">
                                <span className="font-semibold text-slate-600">
                                  {lesson.type === 'VIDEO' && 'Video Stream'}
                                  {lesson.type === 'PDF' && 'PDF Slide Deck'}
                                  {lesson.type === 'DOCUMENT' && 'Document / Handbook'}
                                  {lesson.type === 'EXTERNAL_LINK' && 'External Lab'}
                                  {lesson.type === 'TEXT' && 'Interactive Guide'}
                                </span>
                                <span>•</span>
                                <span>{formatDuration(lesson.duration)}</span>
                              </div>
                            </div>
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteLesson(lesson.id)}
                            className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Lesson Creation Dialog with PDF / Video / Document / Text */}
          <Dialog open={lessonModalOpen} onOpenChange={setLessonModalOpen}>
            <DialogContent className="sm:max-w-lg rounded-lg bg-white">
              <DialogHeader>
                <DialogTitle>Add Lesson or Upload Material</DialogTitle>
                <DialogDescription className="text-xs">
                  Choose video, PDF slides, uploaded documents, or rich text guides.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreateLesson} className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Lesson Title *</Label>
                  <Input
                    placeholder="e.g. Network Layer Fundamentals & IP Addressing"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="rounded-xl text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Lesson Format</Label>
                    <Select
                      value={lessonType}
                      onValueChange={(val: any) => setLessonType(val as LessonType)}
                    >
                      <SelectTrigger className="text-xs rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={LessonType.TEXT} className="text-xs">
                          📝 Interactive Text Guide
                        </SelectItem>
                        <SelectItem value={LessonType.VIDEO} className="text-xs">
                          🎬 Video Lesson
                        </SelectItem>
                        <SelectItem value={LessonType.PDF} className="text-xs">
                          📄 PDF / Slide Deck
                        </SelectItem>
                        <SelectItem value={LessonType.DOCUMENT} className="text-xs">
                          📁 Document / Handbook (Word/Excel)
                        </SelectItem>
                        <SelectItem value={LessonType.EXTERNAL_LINK} className="text-xs">
                          🔗 External Lab / Resource Link
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Estimated Duration</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="1"
                        value={lessonDurationVal}
                        onChange={(e) => setLessonDurationVal(Number(e.target.value))}
                        className="rounded-xl text-xs flex-1"
                      />
                      <Select
                        value={lessonDurationUnit}
                        onValueChange={(val: any) => setLessonDurationUnit(val as DurationUnit)}
                      >
                        <SelectTrigger className="text-xs rounded-xl w-28">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MINUTES" className="text-xs">Minutes</SelectItem>
                          <SelectItem value="HOURS" className="text-xs">Hours</SelectItem>
                          <SelectItem value="DAYS" className="text-xs">Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Conditional Fields based on Format */}
                {lessonType === LessonType.VIDEO && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Video Stream URL or MP4 File</Label>
                    <Input
                      placeholder="https://example.com/video.mp4 or YouTube / Vimeo URL"
                      value={lessonVideoUrl}
                      onChange={(e) => setLessonVideoUrl(e.target.value)}
                      className="rounded-xl text-xs"
                    />
                  </div>
                )}

                {lessonType === LessonType.PDF && (
                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <FileType className="h-3.5 w-3.5 text-rose-600" />
                      PDF Document / Slide Deck URL
                    </Label>
                    <Input
                      placeholder="https://example.com/presentation-slides.pdf"
                      value={lessonPdfUrl}
                      onChange={(e) => setLessonPdfUrl(e.target.value)}
                      className="rounded-xl text-xs bg-white"
                    />
                    <p className="text-[11px] text-slate-400">
                      Learners will view the interactive PDF reader and can download the resource.
                    </p>
                  </div>
                )}

                {lessonType === LessonType.DOCUMENT && (
                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <FileSpreadsheet className="h-3.5 w-3.5 text-teal-600" />
                      Document Handbook URL & File Name
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="File Name (e.g. Policies_Handbook.docx)"
                        value={lessonDocName}
                        onChange={(e) => setLessonDocName(e.target.value)}
                        className="rounded-xl text-xs bg-white"
                      />
                      <Input
                        placeholder="File URL or Cloud Link"
                        value={lessonDocUrl}
                        onChange={(e) => setLessonDocUrl(e.target.value)}
                        className="rounded-xl text-xs bg-white"
                      />
                    </div>
                  </div>
                )}

                {lessonType === LessonType.EXTERNAL_LINK && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">External Resource or Interactive Lab URL</Label>
                    <Input
                      placeholder="https://lab.rajanodes.com/simulation-1"
                      value={lessonExternalUrl}
                      onChange={(e) => setLessonExternalUrl(e.target.value)}
                      className="rounded-xl text-xs"
                    />
                  </div>
                )}

                {lessonType === LessonType.TEXT && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Lesson Body Content</Label>
                    <Textarea
                      placeholder="Write structured instructions, core concepts, checklists, and references..."
                      value={lessonTextContent}
                      onChange={(e) => setLessonTextContent(e.target.value)}
                      className="rounded-xl text-xs"
                      rows={5}
                    />
                  </div>
                )}

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setLessonModalOpen(false)} className="rounded-xl">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-indigo-600 text-white font-semibold">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Save Lesson Material
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* TAB 2: ASSESSMENT & QUIZ BANK (Single Choice, Multi Choice, True/False, Paragraph) */}
        <TabsContent value="quiz" className="space-y-6">
          {!activeQuiz ? (
            <Card className="border border-dashed border-slate-200 p-12 text-center bg-white rounded-lg space-y-3">
              <HelpCircle className="h-10 w-10 mx-auto text-slate-300" />
              <h3 className="font-bold text-sm text-slate-800">No final assessment attached</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Attach an assessment to verify employee comprehension with True/False, Multiple Choice, or Paragraph questions.
              </p>
              <Button size="sm" onClick={() => setQuizModalOpen(true)} className="text-xs font-semibold rounded-xl bg-indigo-600 text-white">
                <Plus className="h-3.5 w-3.5 mr-1" /> Create Course Assessment
              </Button>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-5 flex items-center justify-between">
                <div>
                  <Badge className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border-indigo-100 mb-1">
                    Pass Mark: {activeQuiz.passPercentage}% Required
                  </Badge>
                  <h3 className="font-bold text-base text-slate-900">{activeQuiz.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeQuiz.questions?.length || 0} Questions configured • Max attempts: {activeQuiz.maxAttempts || 3}
                  </p>
                </div>

                <Dialog open={questionModalOpen} onOpenChange={setQuestionModalOpen}>
                  <DialogTrigger
                    render={
                      <Button size="sm" className="text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
                        <Plus className="h-3.5 w-3.5 mr-1" /> Add Question
                      </Button>
                    }
                  />
                  <DialogContent className="sm:max-w-lg rounded-lg bg-white">
                    <DialogHeader>
                      <DialogTitle>Add Assessment Question</DialogTitle>
                      <DialogDescription className="text-xs">
                        Select question type: True/False, Single Choice, Multiple Choice, or Paragraph response.
                      </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleAddQuestion} className="space-y-4 py-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Question Prompt *</Label>
                        <Textarea
                          placeholder="e.g. Explain how subnet masking functions in IPv4 networks, or select the correct security principle."
                          value={qText}
                          onChange={(e) => setQText(e.target.value)}
                          className="rounded-xl text-xs"
                          rows={2}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold">Question Format</Label>
                          <Select
                            value={qType}
                            onValueChange={(val: any) => setQType(val as QuestionType)}
                          >
                            <SelectTrigger className="text-xs rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={QuestionType.SINGLE_CHOICE} className="text-xs">
                                🔘 Single Choice (1 Correct)
                              </SelectItem>
                              <SelectItem value={QuestionType.MULTIPLE_CHOICE} className="text-xs">
                                ☑️ Multiple Choice (Multi-Select)
                              </SelectItem>
                              <SelectItem value={QuestionType.TRUE_FALSE} className="text-xs">
                                ⚖️ True / False
                              </SelectItem>
                              <SelectItem value={QuestionType.SHORT_ANSWER} className="text-xs">
                                📝 Paragraph / Open Text
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold">Points Weight</Label>
                          <Input
                            type="number"
                            min="1"
                            value={qPoints}
                            onChange={(e) => setQPoints(Number(e.target.value))}
                            className="rounded-xl text-xs"
                          />
                        </div>
                      </div>

                      {/* True / False Selection */}
                      {qType === QuestionType.TRUE_FALSE && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <Label className="text-xs font-bold text-slate-700">Correct Statement Value</Label>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setQOptions([{ text: 'True', isCorrect: true }, { text: 'False', isCorrect: false }])}
                              className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                qOptions[0]?.isCorrect
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              ✓ Statement is TRUE
                            </button>
                            <button
                              type="button"
                              onClick={() => setQOptions([{ text: 'True', isCorrect: false }, { text: 'False', isCorrect: true }])}
                              className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                !qOptions[0]?.isCorrect
                                  ? 'bg-rose-50 text-rose-800 border-rose-300 shadow-2xs'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              ✗ Statement is FALSE
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Paragraph / Short Answer */}
                      {qType === QuestionType.SHORT_ANSWER && (
                        <div className="space-y-1.5 pt-2 border-t border-slate-100">
                          <Label className="text-xs font-semibold">Model Answer / Grading Rubric Guidance</Label>
                          <Textarea
                            placeholder="Provide key points expected in the employee's paragraph response..."
                            value={qExplanation}
                            onChange={(e) => setQExplanation(e.target.value)}
                            className="rounded-xl text-xs"
                            rows={3}
                          />
                        </div>
                      )}

                      {/* Options for Single & Multiple Choice */}
                      {(qType === QuestionType.SINGLE_CHOICE || qType === QuestionType.MULTIPLE_CHOICE) && (
                        <div className="space-y-2.5 pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-bold text-slate-700">
                              Answer Options ({qType === QuestionType.MULTIPLE_CHOICE ? 'Check all correct' : 'Select 1 correct'})
                            </Label>
                          </div>

                          {qOptions.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-2">
                              <input
                                type={qType === QuestionType.MULTIPLE_CHOICE ? 'checkbox' : 'radio'}
                                name="correctOption"
                                checked={opt.isCorrect}
                                onChange={(e) => {
                                  if (qType === QuestionType.MULTIPLE_CHOICE) {
                                    const next = [...qOptions];
                                    next[oIdx].isCorrect = e.target.checked;
                                    setQOptions(next);
                                  } else {
                                    setQOptions(
                                      qOptions.map((o, idx) => ({ ...o, isCorrect: idx === oIdx }))
                                    );
                                  }
                                }}
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 rounded"
                              />
                              <Input
                                placeholder={`Option ${oIdx + 1}`}
                                value={opt.text}
                                onChange={(e) => {
                                  const next = [...qOptions];
                                  next[oIdx].text = e.target.value;
                                  setQOptions(next);
                                }}
                                className="text-xs rounded-xl flex-1"
                                required
                              />
                            </div>
                          ))}

                          {qOptions.length < 5 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setQOptions([...qOptions, { text: '', isCorrect: false }])
                              }
                              className="text-xs text-indigo-600 h-7"
                            >
                              + Add Another Option
                            </Button>
                          )}
                        </div>
                      )}

                      <DialogFooter className="pt-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setQuestionModalOpen(false)} className="rounded-xl">
                          Cancel
                        </Button>
                        <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-indigo-600 text-white font-semibold">
                          {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                          Save Question
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </Card>

              {/* Questions List */}
              <div className="space-y-3">
                {activeQuiz.questions?.map((q: any, qIdx: number) => (
                  <Card key={q.id} className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-600">Q{qIdx + 1}.</span>
                          <Badge className="text-[9px] font-bold bg-slate-100 text-slate-700 border-slate-200">
                            {q.type.replace('_', ' ')} • {q.points} pt
                          </Badge>
                        </div>
                        <p className="text-sm font-bold text-slate-900">{q.text}</p>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {q.type === 'SHORT_ANSWER' ? (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">Model Rubric Guidance:</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{q.options?.[0]?.text || 'Open paragraph response evaluation'}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-3 border-l-2 border-indigo-200">
                        {q.options?.map((opt: any) => (
                          <div
                            key={opt.id}
                            className={`text-xs p-2.5 rounded-xl ${
                              opt.isCorrect
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold flex items-center justify-between'
                                : 'text-slate-600 bg-slate-50 border border-slate-100'
                            }`}
                          >
                            <span>{opt.text}</span>
                            {opt.isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Quiz Creation Dialog */}
          <Dialog open={quizModalOpen} onOpenChange={setQuizModalOpen}>
            <DialogContent className="sm:max-w-md rounded-lg bg-white">
              <DialogHeader>
                <DialogTitle>Create Course Assessment</DialogTitle>
                <DialogDescription className="text-xs">
                  Attach an assessment required for course completion.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateQuiz} className="space-y-3 py-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Quiz Title *</Label>
                  <Input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} className="rounded-xl text-xs" required />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Pass Threshold (%)</Label>
                  <Input
                    type="number"
                    value={quizPass}
                    onChange={(e) => setQuizPass(Number(e.target.value))}
                    className="rounded-xl text-xs"
                  />
                </div>
                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setQuizModalOpen(false)} className="rounded-xl">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-indigo-600 text-white font-semibold">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Create Quiz
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* TAB 3: SETTINGS & COMPLIANCE RULES */}
        <TabsContent value="settings">
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-5 pb-3 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900">General Course Specifications</CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Update course duration, difficulty rating, and category tagging.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Course Title *</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl text-xs" required />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Description</Label>
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl text-xs" rows={3} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Category</Label>
                    <Select value={categoryId} onValueChange={(val: any) => setCategoryId(val || '')}>
                      <SelectTrigger className="text-xs rounded-xl">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id} className="text-xs">
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Difficulty Level</Label>
                    <Select value={difficulty} onValueChange={(val: any) => setDifficulty(val as Difficulty)}>
                      <SelectTrigger className="text-xs rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={Difficulty.BEGINNER} className="text-xs">Beginner</SelectItem>
                        <SelectItem value={Difficulty.INTERMEDIATE} className="text-xs">Intermediate</SelectItem>
                        <SelectItem value={Difficulty.ADVANCED} className="text-xs">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Estimated Course Duration</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="1"
                        value={durationValue}
                        onChange={(e) => setDurationValue(Number(e.target.value))}
                        className="rounded-xl text-xs flex-1"
                      />
                      <Select
                        value={durationUnit}
                        onValueChange={(val: any) => setDurationUnit(val as DurationUnit)}
                      >
                        <SelectTrigger className="text-xs rounded-xl w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MINUTES" className="text-xs">Minutes</SelectItem>
                          <SelectItem value="HOURS" className="text-xs">Hours</SelectItem>
                          <SelectItem value="DAYS" className="text-xs">Days</SelectItem>
                          <SelectItem value="WEEKS" className="text-xs">Weeks</SelectItem>
                          <SelectItem value="MONTHS" className="text-xs">Months</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Passing Mark (%)</Label>
                    <Input type="number" value={passPercentage} onChange={(e) => setPassPercentage(Number(e.target.value))} className="rounded-xl text-xs" />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900">Mandatory Statutory Training</p>
                      <p className="text-[11px] text-slate-500">Track in regulatory compliance dashboards</p>
                    </div>
                    <Switch checked={mandatory} onCheckedChange={setMandatory} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900">Issue Verified Certificate</p>
                      <p className="text-[11px] text-slate-500">Automatically grant cryptographic credential upon 100% completion</p>
                    </div>
                    <Switch checked={certificateEnabled} onCheckedChange={setCertificateEnabled} />
                  </div>
                </div>
              </CardContent>

              <div className="p-5 border-t border-slate-100 flex justify-end">
                <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                  Save Specifications
                </Button>
              </div>
            </Card>
          </form>
        </TabsContent>

        {/* TAB 4: ENROLLED LEARNERS ROSTER */}
        <TabsContent value="learners" className="space-y-5">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
            <div className="p-5 pb-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Course Enrolment Roster ({enrollments.length})</h3>
                <p className="text-xs text-slate-500 mt-0.5">Live training progress per enrolled staff member</p>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70">
                  <TableHead className="text-xs font-bold text-slate-600">Employee</TableHead>
                  <TableHead className="text-xs font-bold text-slate-600">Department</TableHead>
                  <TableHead className="text-xs font-bold text-slate-600">Assigned</TableHead>
                  <TableHead className="text-xs font-bold text-slate-600">Progress</TableHead>
                  <TableHead className="text-xs font-bold text-slate-600">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-xs text-slate-400">
                      No employees enrolled in this course yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  enrollments.map((enr: any) => (
                    <TableRow key={enr.id} className="hover:bg-slate-50/60">
                      <TableCell className="py-3">
                        <p className="font-bold text-xs text-slate-900">
                          {enr.user.firstName} {enr.user.lastName}
                        </p>
                        <p className="text-[11px] text-slate-400">{enr.user.email}</p>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {enr.user.department?.name || 'General'}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {new Date(enr.assignedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="w-36">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-slate-900">{enr.progress}%</span>
                          <Progress value={enr.progress} className="h-1.5 bg-slate-100" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`text-[10px] font-bold ${
                            enr.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          }`}
                        >
                          {enr.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
