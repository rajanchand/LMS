'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Route, Plus, Trash2, Pencil, BookOpen, Layers, CheckCircle2, Loader2, Award, Sparkles } from 'lucide-react';
import { createLearningPathAction, deleteLearningPathAction } from '@/actions/learning-path.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface LearningPathManagerProps {
  learningPaths: any[];
  courses: any[];
  companyId: string;
}

export function LearningPathManager({ learningPaths, courses, companyId }: LearningPathManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  const handleToggleCourse = (courseId: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    startTransition(async () => {
      const res = await createLearningPathAction({
        title,
        description,
        courseIds: selectedCourseIds,
      });

      if (res.success) {
        toast.success(`Learning path "${title}" created!`);
        setCreateModalOpen(false);
        setTitle('');
        setDescription('');
        setSelectedCourseIds([]);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create learning path');
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove curriculum path "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteLearningPathAction(id);
      if (res.success) {
        toast.success('Learning path removed');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to delete learning path');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
              Curriculum Bundles
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Learning Paths ({learningPaths.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Curate sequential multi-course tracks for new employee induction and technical role readiness.
          </p>
        </div>

        <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
          <DialogTrigger
            render={
              <Button size="sm" className="text-xs font-semibold rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white shadow-xs cursor-pointer">
                <Plus className="h-3.5 w-3.5 mr-1" /> Create Learning Path
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg bg-white rounded-lg border-slate-200">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-900">Create Learning Path</DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Bundle courses into an ordered, sequential curriculum for automated assignment.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Path Title *</Label>
                <Input
                  placeholder="e.g. Rajanodes FTTH Technician Onboarding"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-9 rounded-xl text-xs border-slate-200"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Description</Label>
                <Textarea
                  placeholder="Mandatory training curriculum for all incoming technical personnel..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-xl text-xs border-slate-200"
                  rows={3}
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <Label className="text-xs font-semibold text-slate-700">
                  Select Included Courses ({selectedCourseIds.length} selected)
                </Label>
                <div className="max-h-48 overflow-y-auto space-y-1.5 border border-slate-200 rounded-xl p-2 bg-slate-50/50 custom-scrollbar">
                  {courses.map((course) => {
                    const isSelected = selectedCourseIds.includes(course.id);
                    return (
                      <div
                        key={course.id}
                        onClick={() => handleToggleCourse(course.id)}
                        className={`p-2.5 rounded-lg text-xs flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-red-50 text-red-950 font-semibold border border-red-200 shadow-2xs'
                            : 'hover:bg-slate-100/70 text-slate-700'
                        }`}
                      >
                        <span className="truncate">{course.title}</span>
                        {isSelected && <CheckCircle2 className="h-4 w-4 text-[#c8102e] shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setCreateModalOpen(false)} className="rounded-xl text-xs">
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold">
                  {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                  Save Learning Path
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Learning Paths List */}
      {learningPaths.length === 0 ? (
        <Card className="border border-dashed border-slate-200 p-12 text-center bg-white rounded-lg">
          <Route className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-sm text-slate-900">No learning paths created yet</h3>
          <p className="text-xs text-slate-500 mt-1">
            Click "Create Learning Path" to bundle courses into ordered onboarding programs.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {learningPaths.map((lp) => (
            <Card key={lp.id} className="border border-slate-200/90 shadow-2xs bg-white rounded-lg flex flex-col justify-between overflow-hidden">
              <CardHeader className="p-5 pb-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge className="text-[10px] font-bold bg-purple-50 text-purple-700 border-purple-200">
                    {lp.courses.length} Sequential Courses
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    onClick={() => handleDelete(lp.id, lp.title)}
                    title="Delete learning path"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <CardTitle className="text-base font-bold text-slate-900">{lp.title}</CardTitle>
                <CardDescription className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                  {lp.description || 'Structured employee curriculum for Rajanodes.'}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 pt-0 space-y-3">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1.5 text-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                    Curriculum Sequence
                  </span>
                  <ol className="list-decimal pl-4 space-y-1 text-slate-600 font-medium">
                    {lp.courses.map((c: any) => (
                      <li key={c.id} className="truncate">
                        {c.course.title}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 font-medium">
                  <span>{lp._count?.enrollments || 0} Staff enrolled</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
