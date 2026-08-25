'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  MapPin,
  Plus,
  Trash2,
  Users,
  Loader2,
  FolderTree,
  Pencil,
  Tag,
  ChevronRight,
  Shield,
  Layers,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  createDepartmentAction,
  updateDepartmentAction,
  deleteDepartmentAction,
  createTeamAction,
  updateTeamAction,
  deleteTeamAction,
  createLocationAction,
  deleteLocationAction,
} from '@/actions/department.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

interface DepartmentManagerProps {
  departments: Array<{
    id: string;
    name: string;
    description?: string | null;
    teams?: Array<{ id: string; name: string }>;
    _count?: {
      users: number;
    };
  }>;
  locations: Array<{
    id: string;
    name: string;
    address?: string | null;
    _count?: {
      users: number;
    };
  }>;
  companyId: string;
}

export function DepartmentManager({ departments, locations, companyId }: DepartmentManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create Department Modal
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');

  // Edit Department Modal
  const [editDeptModalOpen, setEditDeptModalOpen] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState('');
  const [editDeptName, setEditDeptName] = useState('');
  const [editDeptDesc, setEditDeptDesc] = useState('');

  // Add Subdepartment Modal
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [selectedDeptForTeam, setSelectedDeptForTeam] = useState<{ id: string; name: string } | null>(null);
  const [teamName, setTeamName] = useState('');

  // Edit Subdepartment Modal
  const [editTeamModalOpen, setEditTeamModalOpen] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState('');
  const [editingTeamName, setEditingTeamName] = useState('');

  // Create Location Modal
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [locName, setLocName] = useState('');
  const [locAddress, setLocAddress] = useState('');

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim()) return;

    startTransition(async () => {
      const res = await createDepartmentAction({ name: deptName.trim(), description: deptDesc.trim() });
      if (res.success) {
        toast.success(`Department "${deptName}" created!`);
        setDeptModalOpen(false);
        setDeptName('');
        setDeptDesc('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create department');
      }
    });
  };

  const handleUpdateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDeptName.trim() || !editingDeptId) return;

    startTransition(async () => {
      const res = await updateDepartmentAction(editingDeptId, {
        name: editDeptName.trim(),
        description: editDeptDesc.trim(),
      });
      if (res.success) {
        toast.success(`Department updated!`);
        setEditDeptModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update department');
      }
    });
  };

  const handleDeleteDepartment = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete department "${name}" and all associated subdepartments?`)) return;
    startTransition(async () => {
      const res = await deleteDepartmentAction(id);
      if (res.success) {
        toast.success(`Department "${name}" deleted.`);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to delete department');
      }
    });
  };

  const handleAddSubdepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeptForTeam || !teamName.trim()) return;

    startTransition(async () => {
      const res = await createTeamAction({
        departmentId: selectedDeptForTeam.id,
        name: teamName.trim(),
      });
      if (res.success) {
        toast.success(`Subdepartment "${teamName}" added under ${selectedDeptForTeam.name}!`);
        setTeamModalOpen(false);
        setTeamName('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to add subdepartment');
      }
    });
  };

  const handleUpdateSubdepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeamName.trim() || !editingTeamId) return;

    startTransition(async () => {
      const res = await updateTeamAction(editingTeamId, editingTeamName.trim());
      if (res.success) {
        toast.success(`Subdepartment updated to "${editingTeamName}"!`);
        setEditTeamModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update subdepartment');
      }
    });
  };

  const handleDeleteTeam = async (teamId: string, teamName: string) => {
    if (!confirm(`Delete subdepartment "${teamName}"?`)) return;
    startTransition(async () => {
      const res = await deleteTeamAction(teamId);
      if (res.success) {
        toast.success(`Subdepartment "${teamName}" removed.`);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to remove subdepartment');
      }
    });
  };

  const handleCreateLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim()) return;

    startTransition(async () => {
      const res = await createLocationAction({ name: locName.trim(), address: locAddress.trim() });
      if (res.success) {
        toast.success(`Location "${locName}" created!`);
        setLocModalOpen(false);
        setLocName('');
        setLocAddress('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create location');
      }
    });
  };

  const handleDeleteLocation = async (id: string, name: string) => {
    if (!confirm(`Delete location "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteLocationAction(id);
      if (res.success) {
        toast.success(`Location deleted.`);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to delete location');
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* ── Departments Section ── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                Organizational Hierarchy
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              Departments & Subdepartments ({departments.length})
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage Rajanodes operational departments, configure nested subdepartments (e.g. Chat Support, Vendor Support, L1/L2), and tag supervisors.
            </p>
          </div>

          <Dialog open={deptModalOpen} onOpenChange={setDeptModalOpen}>
            <DialogTrigger
              render={
                <Button size="sm" className="text-xs font-semibold rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white shadow-xs cursor-pointer">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Department
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md bg-white rounded-lg border-slate-200">
              <DialogHeader>
                <DialogTitle className="text-base font-bold text-slate-900">Add New Department</DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Create an organizational department for grouping staff and configuring induction tracks.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateDepartment} className="space-y-3.5 py-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Department Name *</Label>
                  <Input
                    placeholder="e.g. Customer Support, FTTH, NOC, QA"
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    className="h-9 rounded-xl text-xs border-slate-200"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Description</Label>
                  <Input
                    placeholder="Brief description of department scope"
                    value={deptDesc}
                    onChange={(e) => setDeptDesc(e.target.value)}
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>
                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setDeptModalOpen(false)} className="rounded-xl text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold">
                    {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                    Create Department
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Attractive Rectangular Department Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept) => (
            <Card
              key={dept.id}
              className="border border-slate-200/90 shadow-2xs hover:shadow-md bg-white rounded-lg transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div>
                {/* Top Accent Stripe */}
                <div className="h-1.5 bg-gradient-to-r from-[#c8102e] to-[#0b1f3a]" />

                <div className="p-5 pb-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-red-50 text-[#c8102e] flex items-center justify-center font-bold shadow-2xs">
                        <Building2 className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 leading-tight">{dept.name}</h3>
                        <Badge className="bg-slate-50 text-slate-600 border-slate-200 text-[10px] font-semibold mt-0.5">
                          {dept._count?.users || 0} Staff Tagged
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingDeptId(dept.id);
                          setEditDeptName(dept.name);
                          setEditDeptDesc(dept.description || '');
                          setEditDeptModalOpen(true);
                        }}
                        className="h-7 w-7 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                        title="Edit department"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteDepartment(dept.id, dept.name)}
                        className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete department"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1">
                    {dept.description || 'Rajanodes corporate operational department.'}
                  </p>

                  {/* Subdepartments (Sub-teams) with Inline Edit & Delete */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <FolderTree className="h-3 w-3 text-slate-400" /> Subdepartments ({dept.teams?.length || 0})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDeptForTeam({ id: dept.id, name: dept.name });
                          setTeamModalOpen(true);
                        }}
                        className="text-[10px] font-bold text-[#c8102e] hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="h-2.5 w-2.5" /> Add Sub-team
                      </button>
                    </div>

                    {(!dept.teams || dept.teams.length === 0) ? (
                      <p className="text-[11px] text-slate-400 italic">No subdepartments configured yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {dept.teams.map((team) => (
                          <div
                            key={team.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/90 text-[11px] font-semibold text-slate-700 group/pill hover:border-red-200 hover:bg-red-50/50 transition-colors shadow-2xs"
                          >
                            <span className="text-slate-800">{team.name}</span>
                            
                            <div className="flex items-center gap-0.5 opacity-60 group-hover/pill:opacity-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTeamId(team.id);
                                  setEditingTeamName(team.name);
                                  setEditTeamModalOpen(true);
                                }}
                                className="text-slate-400 hover:text-indigo-600 cursor-pointer p-0.5 rounded"
                                title="Edit subdepartment"
                              >
                                <Pencil className="h-2.5 w-2.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTeam(team.id, team.name)}
                                className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5 rounded"
                                title="Remove subdepartment"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-slate-50 bg-slate-50/40">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="w-full h-8 text-[11px] font-semibold rounded-xl bg-white border-slate-200 hover:bg-slate-50"
                >
                  <a href={`/admin/employees?departmentId=${dept.id}`}>
                    <Users className="h-3 w-3 mr-1 text-[#c8102e]" /> View {dept.name} Staff
                  </a>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Locations / Branch Offices Section ── */}
      <div className="space-y-4 pt-6 border-t border-slate-200/80">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Offices, NOC Sites & Regional Branches ({locations.length})
            </h2>
            <p className="text-xs text-slate-500">Regional NOC centers, transmission hubs, and branch offices in Nepal.</p>
          </div>

          <Dialog open={locModalOpen} onOpenChange={setLocModalOpen}>
            <DialogTrigger
              render={
                <Button size="sm" variant="outline" className="text-xs font-semibold rounded-xl border-slate-200 bg-white hover:bg-slate-50">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Location
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md bg-white rounded-lg border-slate-200">
              <DialogHeader>
                <DialogTitle className="text-base font-bold text-slate-900">Add Branch / Regional Site</DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Create a physical NOC facility, branch, or remote operational site.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateLocation} className="space-y-3.5 py-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Site / Branch Name *</Label>
                  <Input
                    placeholder="e.g. Kathmandu HQ, Pokhara NOC, Biratnagar Hub"
                    value={locName}
                    onChange={(e) => setLocName(e.target.value)}
                    className="h-9 rounded-xl text-xs border-slate-200"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Address</Label>
                  <Input
                    placeholder="e.g. Tinkune, Kathmandu, Nepal"
                    value={locAddress}
                    onChange={(e) => setLocAddress(e.target.value)}
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>
                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setLocModalOpen(false)} className="rounded-xl text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold">
                    {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                    Create Location
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {locations.map((loc) => (
            <Card key={loc.id} className="border border-slate-200/90 shadow-2xs p-5 bg-white rounded-lg space-y-1 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <h3 className="font-bold text-sm text-slate-900">{loc.name}</h3>
                </div>
                <p className="text-xs text-slate-500 truncate mt-0.5">{loc.address || 'Rajanodes facility'}</p>
                <p className="text-[11px] text-slate-400 font-medium pt-2">
                  {loc._count?.users || 0} employees assigned
                </p>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDeleteLocation(loc.id, loc.name)}
                className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 h-7 w-7 rounded-lg"
                title="Delete location"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Edit Department Modal ── */}
      <Dialog open={editDeptModalOpen} onOpenChange={setEditDeptModalOpen}>
        <DialogContent className="sm:max-w-md bg-white rounded-lg border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">Edit Department</DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Update department name and operational scope description.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateDepartment} className="space-y-3.5 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Department Name *</Label>
              <Input
                value={editDeptName}
                onChange={(e) => setEditDeptName(e.target.value)}
                className="h-9 rounded-xl text-xs border-slate-200"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Description</Label>
              <Input
                value={editDeptDesc}
                onChange={(e) => setEditDeptDesc(e.target.value)}
                className="h-9 rounded-xl text-xs border-slate-200"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditDeptModalOpen(false)} className="rounded-xl text-xs">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#0b1f3a] hover:bg-[#071628] text-white text-xs font-semibold">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Add Subdepartment Modal ── */}
      <Dialog open={teamModalOpen} onOpenChange={setTeamModalOpen}>
        <DialogContent className="sm:max-w-md bg-white rounded-lg border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Add Subdepartment under {selectedDeptForTeam?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Examples: Chat Support, Vendor Support, L1 Support, L2 Support, Onsite Team, Activations.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubdepartment} className="space-y-3.5 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Subdepartment Name *</Label>
              <Input
                placeholder="e.g. Chat Support, Vendor Support, L1 Support"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="h-9 rounded-xl text-xs border-slate-200"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setTeamModalOpen(false)} className="rounded-xl text-xs">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                Add Subdepartment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Edit Subdepartment Modal ── */}
      <Dialog open={editTeamModalOpen} onOpenChange={setEditTeamModalOpen}>
        <DialogContent className="sm:max-w-md bg-white rounded-lg border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">Edit Subdepartment</DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Rename this subdepartment / sub-team.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateSubdepartment} className="space-y-3.5 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Subdepartment Name *</Label>
              <Input
                value={editingTeamName}
                onChange={(e) => setEditingTeamName(e.target.value)}
                className="h-9 rounded-xl text-xs border-slate-200"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditTeamModalOpen(false)} className="rounded-xl text-xs">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#0b1f3a] hover:bg-[#071628] text-white text-xs font-semibold">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                Save Subdepartment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
