'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { enrollEmployeeAction } from '@/actions/enrollment.actions';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
import { BookOpen, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AssignCourseDialogProps {
  userId: string;
  userName: string;
  courses: any[];
}

export function AssignCourseDialog({ userId, userName, courses }: AssignCourseDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleAssign = async () => {
    if (!selectedCourseId) {
      toast.error('Please select a course to assign');
      return;
    }

    startTransition(async () => {
      const res = await enrollEmployeeAction({
        userId,
        courseId: selectedCourseId,
      });

      if (res.success) {
        toast.success(`Course assigned to ${userName}!`);
        setOpen(false);
        setSelectedCourseId('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to assign course');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="text-xs font-semibold shadow-xs">
            <Plus className="h-3.5 w-3.5 mr-1" /> Assign Training
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Course to {userName}</DialogTitle>
          <DialogDescription className="text-xs">
            Select an active course from the company catalogue to assign.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Select Course</Label>
            <Select value={selectedCourseId} onValueChange={(val: any) => setSelectedCourseId(val || '')}>
              <SelectTrigger className="text-xs">
                <SelectValue placeholder="Choose a course..." />
              </SelectTrigger>
              <SelectContent>
                {courses.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="text-xs">
                    {c.title} {c.mandatory ? '(Mandatory)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleAssign} disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
            Assign Course
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
