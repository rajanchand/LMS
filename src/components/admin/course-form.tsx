'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Difficulty, CourseStatus } from '@/generated/prisma/enums';
import { createCourseAction, updateCourseAction } from '@/actions/course.actions';
import { durationToMinutes, minutesToBestUnit, DurationUnit } from '@/lib/duration';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, ArrowRight } from 'lucide-react';

interface CourseFormProps {
  categories: any[];
  initialData?: any;
  isEditing?: boolean;
}

export function CourseForm({ categories, initialData, isEditing }: CourseFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const initialDuration = minutesToBestUnit(initialData?.estimatedDuration);

  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || (categories[0]?.id ?? ''));
  const [difficulty, setDifficulty] = useState<Difficulty>(initialData?.difficulty || Difficulty.BEGINNER);
  const [durationValue, setDurationValue] = useState(initialDuration.value);
  const [durationUnit, setDurationUnit] = useState<DurationUnit>(initialDuration.unit);
  const [mandatory, setMandatory] = useState(initialData?.mandatory ?? false);
  const [certificateEnabled, setCertificateEnabled] = useState(initialData?.certificateEnabled ?? true);
  const [passPercentage, setPassPercentage] = useState(initialData?.passPercentage || 70);
  const [dueInDays, setDueInDays] = useState(initialData?.dueInDays || 14);
  const [status, setStatus] = useState<CourseStatus>(initialData?.status || CourseStatus.DRAFT);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedMinutes = durationToMinutes(durationValue, durationUnit);

    startTransition(async () => {
      let res;
      if (isEditing && initialData?.id) {
        res = await updateCourseAction(initialData.id, {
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
      } else {
        res = await createCourseAction({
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
      }

      if (res.success) {
        toast.success(isEditing ? 'Course updated successfully!' : 'Course created successfully!');
        if (!isEditing && res.course?.id) {
          router.push(`/admin/courses/${res.course.id}/edit`);
        } else {
          router.push('/admin/courses');
        }
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to save course');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {isEditing ? 'Edit Course Specifications' : 'Create New Training Course'}
        </h1>
        <p className="text-xs text-slate-500">
          Define course metadata, duration, passing standards, and certification rules before curating modules.
        </p>
      </div>

      <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-sm font-bold text-slate-900">Basic Course Details</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Basic information, category classification, and difficulty level.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Course Title *</Label>
            <Input
              placeholder="e.g. Cybersecurity Essentials & Data Privacy"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl text-xs"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Description</Label>
            <Textarea
              placeholder="Comprehensive overview of learning outcomes and key topics..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl text-xs"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Category Tag</Label>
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
              <Label className="text-xs font-semibold text-slate-700">Difficulty Level</Label>
              <Select
                value={difficulty}
                onValueChange={(val: any) => setDifficulty(val as Difficulty)}
              >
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
              <Label className="text-xs font-semibold text-slate-700">Publication Status</Label>
              <Select
                value={status}
                onValueChange={(val: any) => setStatus(val as CourseStatus)}
              >
                <SelectTrigger className="text-xs rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CourseStatus.DRAFT} className="text-xs">Draft</SelectItem>
                  <SelectItem value={CourseStatus.ACTIVE} className="text-xs">Active (Published)</SelectItem>
                  <SelectItem value={CourseStatus.ARCHIVED} className="text-xs">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Estimated Duration</Label>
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
          </div>
        </CardContent>
      </Card>

      {/* Compliance & Rules */}
      <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-sm font-bold text-slate-900">Compliance & Accreditation Standards</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Configure completion thresholds, deadlines, and automated certificate issuing.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Pass Mark Percentage (%)</Label>
              <Input
                type="number"
                value={passPercentage}
                onChange={(e) => setPassPercentage(Number(e.target.value))}
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Completion Due In (Days)</Label>
              <Input
                type="number"
                value={dueInDays}
                onChange={(e) => setDueInDays(Number(e.target.value))}
                className="rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-xs font-bold text-slate-900">Mandatory Statutory Training</p>
              <p className="text-[11px] text-slate-500">Required for company compliance reports and audit tracking</p>
            </div>
            <Switch checked={mandatory} onCheckedChange={setMandatory} />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div>
              <p className="text-xs font-bold text-slate-900">Issue Verified Certificate</p>
              <p className="text-[11px] text-slate-500">Automatically grant cryptographic credential upon 100% completion</p>
            </div>
            <Switch checked={certificateEnabled} onCheckedChange={setCertificateEnabled} />
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2 border-t border-slate-100 p-4 bg-slate-50/40">
          <Button type="button" variant="outline" size="sm" onClick={() => router.back()} className="rounded-xl text-xs">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
            {isEditing ? 'Save Changes' : (
              <>
                Create & Open Studio <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
