'use client';

import React, { useState, useTransition } from 'react';
import {
  updateEmployeeAction,
  changeEmployeePasswordAction,
  assignRoleAction,
  deactivateEmployeeAction,
  reactivateEmployeeAction,
} from '@/actions/user.actions';
import { Role } from '@/generated/prisma/enums';
import { enrollEmployeeAction } from '@/actions/enrollment.actions';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Shield,
  Key,
  Save,
  BookOpen,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  ChevronRight,
  Eye,
  Pencil,
  Lock,
  UserCheck,
  AlertTriangle,
  Plus,
  Tv,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface EmployeeProfileProps {
  user: any;
  departments: any[];
  courses: any[];
  managers: any[];
}

export function EmployeeProfileManager({ user, departments, courses, managers }: EmployeeProfileProps) {
  const [isPending, startTransition] = useTransition();

  // Edit Details State
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || '');
  const [jobTitle, setJobTitle] = useState(user.jobTitle || '');
  const [departmentId, setDepartmentId] = useState(user.departmentId || '');
  const [managerId, setManagerId] = useState(user.managerId || '');
  const [role, setRole] = useState<Role>(user.role);
  const [employeeIdVal, setEmployeeIdVal] = useState(user.employeeId || '');

  // Password State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Assign Course State
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const currentDepartment = departments.find((d) => d.id === departmentId);

  const handleSaveDetails = () => {
    startTransition(async () => {
      const res = await updateEmployeeAction(user.id, {
        firstName,
        lastName,
        phone: phone || null,
        jobTitle: jobTitle || null,
        departmentId: departmentId || null,
        managerId: managerId || null,
        employeeId: employeeIdVal || null,
      });
      if (res.success) {
        toast.success('Employee details updated successfully.');
      } else {
        toast.error(res.error || 'Failed to update details.');
      }
    });
  };

  const handleChangeRole = () => {
    startTransition(async () => {
      const res = await assignRoleAction(user.id, role, departmentId || undefined);
      if (res.success) {
        toast.success(`Role changed to ${role.replace('_', ' ')} for ${currentDepartment?.name || 'Department'}`);
      } else {
        toast.error(res.error || 'Failed to change role.');
      }
    });
  };

  const handleChangePassword = () => {
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    startTransition(async () => {
      const res = await changeEmployeePasswordAction(user.id, newPassword);
      if (res.success) {
        toast.success('Password changed successfully.');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(res.error || 'Failed to change password.');
      }
    });
  };

  const handleAssignCourse = () => {
    if (!selectedCourseId) {
      toast.error('Please select a course.');
      return;
    }
    startTransition(async () => {
      const res = await enrollEmployeeAction({
        userId: user.id,
        courseId: selectedCourseId,
        dueDate: dueDate ? new Date(dueDate) : null,
      });
      if (res.success) {
        toast.success('Course assigned successfully.');
        setSelectedCourseId('');
        setDueDate('');
      } else {
        toast.error(res.error || 'Failed to assign course.');
      }
    });
  };

  const handleToggleStatus = () => {
    startTransition(async () => {
      if (user.employmentStatus === 'ACTIVE') {
        const res = await deactivateEmployeeAction(user.id);
        if (res.success) toast.success('Employee deactivated.');
        else toast.error(res.error);
      } else {
        const res = await reactivateEmployeeAction(user.id);
        if (res.success) toast.success('Employee reactivated.');
        else toast.error(res.error);
      }
    });
  };

  const enrolledCourseIds = new Set(user.enrollments?.map((e: any) => e.courseId) || []);
  const availableCourses = courses.filter((c: any) => !enrolledCourseIds.has(c.id));

  return (
    <div className="space-y-6">
      {/* Profile Header Box (Attractive, Rectangular, Human-Crafted) */}
      <Card className="border border-slate-200/90 shadow-sm bg-white rounded-lg overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-[#c8102e] via-[#f59e0b] to-[#0b1f3a]" />
        <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-slate-200 shadow-2xs">
              <AvatarImage src={user.avatar || ''} />
              <AvatarFallback className="bg-gradient-to-br from-[#c8102e] to-[#0b1f3a] text-white text-xl font-bold">
                {user.firstName[0]}{user.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900">{user.firstName} {user.lastName}</h1>
                <Badge className={`text-[10px] font-bold ${
                  user.role === 'SUPER_ADMIN' ? 'bg-red-50 text-red-700 border-red-200' :
                  user.role === 'COMPANY_ADMIN' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                  user.role === 'MANAGER' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  user.role === 'TRAINER' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                  'bg-slate-50 text-slate-700 border-slate-200'
                }`}>
                  {user.role.replace('_', ' ')}
                </Badge>
                <Badge className={`text-[10px] font-bold ${
                  user.employmentStatus === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {user.employmentStatus}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {user.jobTitle || 'Employee'} • <strong className="text-slate-700">{user.department?.name || 'Unassigned'}</strong> • {user.email}
              </p>
              {user.manager && (
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Reports to: <span className="font-semibold text-slate-600">{user.manager.firstName} {user.manager.lastName}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className={`rounded-xl text-xs cursor-pointer ${
                user.employmentStatus === 'ACTIVE'
                  ? 'text-rose-600 border-rose-200 hover:bg-rose-50'
                  : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
              }`}
              onClick={handleToggleStatus}
              disabled={isPending}
            >
              {user.employmentStatus === 'ACTIVE' ? (
                <><XCircle className="h-3.5 w-3.5 mr-1" /> Deactivate</>
              ) : (
                <><CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Reactivate</>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabbed Management Interface */}
      <Tabs defaultValue="role" className="space-y-4">
        <TabsList className="bg-slate-100/80 rounded-xl p-1 h-auto flex-wrap">
          <TabsTrigger value="role" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Shield className="h-3.5 w-3.5 text-[#0b1f3a]" /> Role & Department Access
          </TabsTrigger>
          <TabsTrigger value="details" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Pencil className="h-3.5 w-3.5" /> Edit Profile
          </TabsTrigger>
          <TabsTrigger value="password" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Lock className="h-3.5 w-3.5" /> Change Password
          </TabsTrigger>
          <TabsTrigger value="courses" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <BookOpen className="h-3.5 w-3.5 text-[#c8102e]" /> Assign Courses
          </TabsTrigger>
          <TabsTrigger value="progress" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <BarChart3 className="h-3.5 w-3.5" /> Training Progress
          </TabsTrigger>
          {user.reports && user.reports.length > 0 && (
            <TabsTrigger value="team" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
              <Users className="h-3.5 w-3.5" /> Direct Reports ({user.reports.length})
            </TabsTrigger>
          )}
        </TabsList>

        {/* ── Tab 1: Role & Department Access (Fixed Supervises Department Selection) ── */}
        <TabsContent value="role">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
            <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#0b1f3a]" /> Role & Department Access Assignment
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Designate this employee as a Supervisor, Manager, or HOD of a department. They will oversee all staff tagged in that department.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Department Supervisor Role:</strong> When assigned the <strong>MANAGER</strong> role and tagged to a department (e.g. <em>Customer Support</em>, <em>FTTH</em>, or <em>NOC</em>), they become the department supervisor/HOD. They can view, track reports, and assign coursework to all staff in that department.
                </div>
              </div>

              {/* System Role Selector */}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-800">1. Select System Role</Label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { val: 'EMPLOYEE', label: 'Employee', icon: '👤', desc: 'Standard Learner' },
                    { val: 'TRAINER', label: 'Trainer', icon: '📚', desc: 'Course Builder' },
                    { val: 'MANAGER', label: 'Supervisor / HOD', icon: '👔', desc: 'Team Oversight' },
                    { val: 'COMPANY_ADMIN', label: 'Admin', icon: '🏢', desc: 'Company Ops' },
                    { val: 'SUPER_ADMIN', label: 'Super Admin', icon: '🛡️', desc: 'Full Authority' },
                  ].map((item) => {
                    const isSelected = role === item.val;
                    return (
                      <button
                        key={item.val}
                        type="button"
                        onClick={() => setRole(item.val as Role)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#0b1f3a] bg-blue-50/60 text-[#0b1f3a] shadow-2xs ring-1 ring-[#0b1f3a]'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="text-base">{item.icon}</div>
                        <p className="font-bold text-xs mt-1 leading-tight">{item.label}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Supervises Department - Rich Rectangular Card Selector */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-slate-800">
                    2. Supervises Department & Staff Scope
                  </Label>
                  {currentDepartment && (
                    <Badge className="bg-red-50 text-red-700 border-red-200 text-[10px] font-bold">
                      Selected: {currentDepartment.name}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {departments.map((d: any) => {
                    const isSelected = departmentId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDepartmentId(d.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#c8102e] bg-red-50/70 text-red-950 shadow-2xs ring-1 ring-[#c8102e]'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs truncate">{d.name}</span>
                            {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-[#c8102e] shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                            {d.description || 'Department'}
                          </p>
                        </div>

                        <span className="text-[9px] font-semibold text-slate-500 mt-2 block">
                          {d._count?.users || 0} staff members
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
              <Button
                onClick={handleChangeRole}
                disabled={isPending}
                className="rounded-xl bg-[#0b1f3a] hover:bg-[#0a1f44] text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5 mr-1.5" /> Save Role & Department Assignment
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* ── Tab 2: Edit Details ── */}
        <TabsContent value="details">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
            <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
              <CardTitle className="text-sm font-bold text-slate-900">Employee Personal Details</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Edit basic profile information for this employee.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">First Name</Label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Last Name</Label>
                  <Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Email (read-only)</Label>
                  <Input value={email} readOnly className="h-9 rounded-xl text-xs border-slate-200 bg-slate-50 text-slate-500" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Phone</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977-9800000000" className="h-9 rounded-xl text-xs border-slate-200" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Job Title</Label>
                  <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. FTTH Technician" className="h-9 rounded-xl text-xs border-slate-200" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Employee ID</Label>
                  <Input value={employeeIdVal} onChange={(e) => setEmployeeIdVal(e.target.value)} placeholder="e.g. DH-0042" className="h-9 rounded-xl text-xs border-slate-200" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Department</Label>
                  <Select value={departmentId} onValueChange={(val: any) => setDepartmentId(val || '')}>
                    <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                      <SelectValue placeholder="Select department">
                        {currentDepartment?.name || 'Select department'}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d: any) => (
                        <SelectItem key={d.id} value={d.id} className="text-xs">{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Reports To (Manager)</Label>
                  <Select value={managerId} onValueChange={(val: any) => setManagerId(val || '')}>
                    <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                      <SelectValue placeholder="Select manager" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="" className="text-xs">No Manager</SelectItem>
                      {managers.filter((m: any) => m.id !== user.id).map((m: any) => (
                        <SelectItem key={m.id} value={m.id} className="text-xs">
                          {m.firstName} {m.lastName} ({m.jobTitle || m.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
              <Button
                onClick={handleSaveDetails}
                disabled={isPending}
                className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                <Save className="h-3.5 w-3.5 mr-1.5" /> Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* ── Tab 3: Change Password ── */}
        <TabsContent value="password">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg max-w-lg">
            <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
              <CardTitle className="text-sm font-bold text-slate-900">Reset Employee Password</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Set a new password for <strong>{user.firstName} {user.lastName}</strong>. They will use this to login next time.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">New Password</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="h-9 rounded-xl text-xs border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Confirm New Password</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type password"
                  className="h-9 rounded-xl text-xs border-slate-200"
                />
              </div>
            </CardContent>
            <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
              <Button
                onClick={handleChangePassword}
                disabled={isPending || !newPassword}
                className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                <Key className="h-3.5 w-3.5 mr-1.5" /> Reset Password
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* ── Tab 4: Assign Courses ── */}
        <TabsContent value="courses">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
            <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
              <CardTitle className="text-sm font-bold text-slate-900">Assign Training Course</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Enroll <strong>{user.firstName} {user.lastName}</strong> into a Rajanodes training course with an optional due date.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Select Course</Label>
                  <Select value={selectedCourseId} onValueChange={(val: any) => setSelectedCourseId(val || '')}>
                    <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                      <SelectValue placeholder="Choose a course..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCourses.length === 0 ? (
                        <SelectItem value="none" disabled className="text-xs">All courses already assigned</SelectItem>
                      ) : (
                        availableCourses.map((c: any) => (
                          <SelectItem key={c.id} value={c.id} className="text-xs">{c.title}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Due Date (optional)</Label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
              <Button
                onClick={handleAssignCourse}
                disabled={isPending || !selectedCourseId}
                className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" /> Assign Course
              </Button>
            </CardFooter>
          </Card>

          {/* Current Enrollments */}
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg mt-4">
            <CardHeader className="p-5 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">
                Currently Assigned Coursework ({user.enrollments?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 text-xs">
                {(!user.enrollments || user.enrollments.length === 0) ? (
                  <p className="p-5 text-center text-slate-400">No courses assigned to this employee yet.</p>
                ) : (
                  user.enrollments.map((enr: any) => (
                    <div key={enr.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                      <div className="truncate">
                        <p className="font-semibold text-sm text-slate-900 truncate">{enr.course.title}</p>
                        <p className="text-[11px] text-slate-500">
                          <Badge className={`text-[9px] mr-1.5 ${
                            enr.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            enr.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            enr.status === 'OVERDUE' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            'bg-slate-50 text-slate-600 border-slate-200'
                          }`}>
                            {enr.status.replace('_', ' ')}
                          </Badge>
                          {enr.dueDate && `Due: ${new Date(enr.dueDate).toLocaleDateString()}`}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-slate-900">{enr.progress}%</span>
                        <Progress value={enr.progress} className="h-1.5 w-20 mt-1" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Tab 5: Training Progress & Certificates ── */}
        <TabsContent value="progress">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-5 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900">Training Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      label: 'Total Courses',
                      value: user.enrollments?.length || 0,
                      icon: BookOpen,
                      color: 'text-[#0b1f3a]',
                    },
                    {
                      label: 'Completed',
                      value: user.enrollments?.filter((e: any) => e.status === 'COMPLETED').length || 0,
                      icon: CheckCircle2,
                      color: 'text-emerald-600',
                    },
                    {
                      label: 'In Progress',
                      value: user.enrollments?.filter((e: any) => e.status === 'IN_PROGRESS').length || 0,
                      icon: Clock,
                      color: 'text-amber-600',
                    },
                    {
                      label: 'Certificates',
                      value: user.certificates?.length || 0,
                      icon: Award,
                      color: 'text-[#c8102e]',
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-center"
                    >
                      <stat.icon className={`h-5 w-5 mx-auto ${stat.color}`} />
                      <p className="text-xl font-bold text-slate-900 mt-1">{stat.value}</p>
                      <p className="text-[10px] text-slate-500 font-semibold">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-5 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#c8102e]" /> Rajanodes Certificates ({user.certificates?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                {(!user.certificates || user.certificates.length === 0) ? (
                  <p className="text-xs text-slate-400 text-center py-4">No certificates earned yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {user.certificates.map((c: any) => (
                      <div key={c.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 text-xs flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-900">{c.course.title}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{c.certificateNumber}</p>
                        </div>
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[9px]">
                          {new Date(c.issuedAt).toLocaleDateString()}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Tab 6: Direct Reports ── */}
        {user.reports && user.reports.length > 0 && (
          <TabsContent value="team">
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-5 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Direct Reports & Staff ({user.reports.length})
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Employees reporting directly to {user.firstName} {user.lastName}.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100 text-xs">
                  {user.reports.map((report: any) => (
                    <a
                      key={report.id}
                      href={`/admin/employees/${report.id}`}
                      className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-[11px]">
                          {report.firstName[0]}{report.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-[#c8102e] transition-colors">
                            {report.firstName} {report.lastName}
                          </p>
                          <p className="text-[11px] text-slate-500">{report.jobTitle || report.role.replace('_', ' ')} • {report.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-[9px] ${
                          report.employmentStatus === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {report.employmentStatus}
                        </Badge>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#c8102e] transition-colors" />
                      </div>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
