'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createCategoryAction, deleteCategoryAction } from '@/actions/category.actions';
import {
  FolderPlus,
  Trash2,
  Tag,
  Plus,
  Loader2,
  FolderOpen,
  Sparkles,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface CategoryManagerDialogProps {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    _count?: {
      courses: number;
    };
  }>;
}

export function CategoryManagerDialog({ categories }: CategoryManagerDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      toast.error('Category name is required.');
      return;
    }

    startTransition(async () => {
      const res = await createCategoryAction({ name: newCategoryName.trim() });
      if (res.success) {
        toast.success(`Category "${newCategoryName}" created!`);
        setNewCategoryName('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create category.');
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete category "${name}"?`)) return;

    startTransition(async () => {
      const res = await deleteCategoryAction(id);
      if (res.success) {
        toast.success(`Category "${name}" deleted.`);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to delete category.');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="text-xs font-semibold rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs cursor-pointer"
          >
            <Tag className="h-3.5 w-3.5 mr-1.5 text-red-600" /> Manage Categories ({categories.length})
          </Button>
        }
      />
      <DialogContent className="max-w-md bg-white rounded-lg p-6 border-slate-200 shadow-sm">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-[#c8102e]" /> Course Categories Manager
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Create and organize training curriculum classifications for Rajanodes.
          </DialogDescription>
        </DialogHeader>

        {/* Add New Category Form */}
        <form onSubmit={handleCreate} className="space-y-3 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Add New Category</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. FTTH Engineering, Customer Service..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="h-9 rounded-xl text-xs border-slate-200 focus:bg-white"
                disabled={isPending}
              />
              <Button
                type="submit"
                disabled={isPending || !newCategoryName.trim()}
                className="h-9 rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5 mr-1" />}
                Add
              </Button>
            </div>
          </div>
        </form>

        {/* Existing Categories List */}
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Existing Categories ({categories.length})
          </span>

          <div className="max-h-60 overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
            {categories.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No categories created yet.</p>
            ) : (
              categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/70 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-[#0b1f3a]" />
                    <span className="text-xs font-bold text-slate-800">{cat.name}</span>
                    <Badge className="text-[9px] font-bold bg-white text-slate-600 border-slate-200 h-4.5 px-1.5">
                      {cat._count?.courses || 0} {cat._count?.courses === 1 ? 'course' : 'courses'}
                    </Badge>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(cat.id, cat.name)}
                    disabled={isPending}
                    className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    title="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
