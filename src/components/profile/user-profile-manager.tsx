'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Building2,
  Phone,
  Calendar,
  Briefcase,
  Shield,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Key,
  Save,
  Lock,
  Pencil,
  Sparkles,
  ChevronRight,
  Tv,
  Check,
  FolderTree,
  MapPin,
  FileCheck,
} from 'lucide-react';
import { updateSelfProfileAction, changeSelfPasswordAction } from '@/actions/user.actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface UserProfileManagerProps {
  user: any;
}

export function UserProfileManager({ user }: UserProfileManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Profile Edit State
  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [avatar, setAvatar] = useState(user.avatar || '');

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const totalCourses = user.enrollments?.length || 0;
  const completedCourses = user.enrollments?.filter((e: any) => e.status === 'COMPLETED').length || 0;
  const inProgressCourses = user.enrollments?.filter((e: any) => e.status === 'IN_PROGRESS').length || 0;
  const completionRate = totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0;

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      toast.error('First name and last name are required.');
      return;
    }

    startTransition(async () => {
      const res = await updateSelfProfileAction({
        firstName,
        lastName,
        phone,
        avatar: avatar || undefined,
      });

      if (res.success) {
        toast.success('Your profile details have been saved successfully.');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update profile.');
      }
    });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    startTransition(async () => {
      const res = await changeSelfPasswordAction({
        currentPassword: currentPassword || undefined,
        newPassword,
      });

      if (res.success) {
        toast.success('Password changed successfully! Please use your new password next time.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(res.error || 'Failed to change password.');
      }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── Header Profile Card (Human-Engineered Rectangular Banner) ── */}
      <Card className="border border-slate-200/90 shadow-sm bg-white rounded-lg overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-[#c8102e] via-[#d31027] to-[#0b1f3a] relative">
          <div className="absolute top-3 right-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 shadow-2xs backdrop-blur-xs">
              <Sparkles className="h-3 w-3 text-[#c8102e]" /> Rajanodes Certified Employee
            </span>
          </div>
        </div>

        <div className="p-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-10 mb-4">
            <Avatar className="h-20 w-20 border-4 border-white shadow-md">
              <AvatarImage src={avatar || user.avatar || ''} alt={user.firstName} />
              <AvatarFallback className="bg-gradient-to-br from-[#c8102e] to-[#0b1f3a] text-white text-2xl font-bold">
                {user.firstName[0]}{user.lastName[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="text-xs px-3 py-1 font-bold bg-[#0b1f3a] text-white">
                {user.role.replace('_', ' ')}
              </Badge>
              <Badge
                className={`text-xs px-3 py-1 font-bold ${
                  user.employmentStatus === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {user.employmentStatus}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                {user.jobTitle || 'Corporate Employee'} • <strong className="text-slate-800">{user.department?.name || 'Rajanodes Headquarters'}</strong>
                {user.team?.name ? ` › ${user.team.name}` : ''}
              </p>
            </div>

            <div className="text-left sm:text-right text-xs text-slate-500">
              <p className="font-mono text-slate-700 font-semibold">{user.email}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Employee ID: {user.employeeId || 'DH-STAFF'}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* ── Tabbed Profile Management ── */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-slate-100/80 rounded-xl p-1 h-auto flex-wrap">
          <TabsTrigger value="overview" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3.5 py-2 cursor-pointer font-semibold">
            <BookOpen className="h-3.5 w-3.5 text-[#c8102e]" /> My Training Overview
          </TabsTrigger>
          <TabsTrigger value="edit" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3.5 py-2 cursor-pointer font-semibold">
            <Pencil className="h-3.5 w-3.5 text-[#0b1f3a]" /> Edit Personal Details
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3.5 py-2 cursor-pointer font-semibold">
            <Lock className="h-3.5 w-3.5 text-slate-700" /> Security & Password
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: Overview & Accreditations ── */}
        <TabsContent value="overview" className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Syllabus Courses</span>
              <span className="text-2xl font-bold text-slate-900 mt-1 block">{totalCourses}</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">Assigned to you</span>
            </Card>

            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Completed</span>
              <span className="text-2xl font-bold text-emerald-600 mt-1 block">{completedCourses}</span>
              <span className="text-[11px] text-emerald-600 mt-0.5 block font-semibold">{completionRate}% Completion</span>
            </Card>

            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Active Study</span>
              <span className="text-2xl font-bold text-amber-600 mt-1 block">{inProgressCourses}</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">In progress</span>
            </Card>

            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg p-4.5">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Accreditations</span>
              <span className="text-2xl font-bold text-[#c8102e] mt-1 block">{user.certificates?.length || 0}</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">Rajanodes Certificates</span>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Assigned Courses */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
                <CardHeader className="p-5 border-b border-slate-100 bg-slate-50/40 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900">Enrolled Training Courses</CardTitle>
                    <CardDescription className="text-xs text-slate-500">
                      Your assigned technical modules and compliance requirements.
                    </CardDescription>
                  </div>
                  <Button asChild variant="outline" size="sm" className="h-7 text-xs rounded-xl border-slate-200 bg-white">
                    <Link href="/my-learning">View All</Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100 text-xs">
                    {(!user.enrollments || user.enrollments.length === 0) ? (
                      <p className="p-6 text-center text-slate-400">No courses assigned to your account yet.</p>
                    ) : (
                      user.enrollments.map((enr: any) => (
                        <div key={enr.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                          <div className="truncate">
                            <Link href={`/learn/${enr.courseId}`} className="font-bold text-slate-900 hover:text-[#c8102e] text-xs truncate block">
                              {enr.course.title}
                            </Link>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Status: <strong className="text-slate-700">{enr.status.replace('_', ' ')}</strong>
                              {enr.dueDate ? ` • Due: ${new Date(enr.dueDate).toLocaleDateString()}` : ''}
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

              {/* Assessment History */}
              {user.quizAttempts && user.quizAttempts.length > 0 && (
                <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
                  <CardHeader className="p-5 border-b border-slate-100 bg-slate-50/40">
                    <CardTitle className="text-sm font-bold text-slate-900">Recent Assessment Scores</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-100 text-xs">
                      {user.quizAttempts.map((attempt: any) => (
                        <div key={attempt.id} className="p-4 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900">{attempt.quiz?.title || 'Knowledge Assessment'}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              Submitted {new Date(attempt.startedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge
                            className={`text-xs font-bold ${
                              attempt.passed
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {attempt.score}% {attempt.passed ? 'Passed ✓' : 'Failed ✕'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Col: Employment Info & Official Certificates */}
            <div className="space-y-6">
              {/* Official Rajanodes Certificates */}
              <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
                <CardHeader className="p-5 border-b border-slate-100 bg-slate-50/40">
                  <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#c8102e]" /> Earned Accreditations
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {(!user.certificates || user.certificates.length === 0) ? (
                    <div className="text-center py-6 text-slate-400 space-y-1">
                      <Award className="h-8 w-8 mx-auto opacity-30 text-slate-300" />
                      <p className="text-xs">Complete certificate tracks to earn verifiable Rajanodes accreditations.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {user.certificates.map((c: any) => (
                        <div key={c.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs flex items-center justify-between">
                          <div className="truncate pr-2">
                            <p className="font-bold text-slate-900 truncate">{c.course?.title}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{c.certificateNumber}</p>
                          </div>
                          <Button asChild size="sm" variant="outline" className="h-7 text-[10px] font-bold rounded-lg border-slate-200 bg-white hover:bg-red-50 hover:text-[#c8102e]">
                            <Link href={`/certificate/verify/${c.verificationCode}`}>Verify</Link>
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Department & Workplace Info */}
              <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
                <CardHeader className="p-5 border-b border-slate-100 bg-slate-50/40">
                  <CardTitle className="text-sm font-bold text-slate-900">Workplace Assignment</CardTitle>
                </CardHeader>
                <CardContent className="p-5 space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Department:</span>
                    <span className="font-bold text-slate-800">{user.department?.name || 'Rajanodes Operations'}</span>
                  </div>
                  {user.team && (
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Subdepartment / Team:</span>
                      <span className="font-bold text-slate-800">{user.team.name}</span>
                    </div>
                  )}
                  {user.manager && (
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Supervisor / Manager:</span>
                      <span className="font-bold text-slate-800">{user.manager.firstName} {user.manager.lastName}</span>
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Location / NOC Site:</span>
                      <span className="font-bold text-slate-800">{user.location.name}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Start Date:</span>
                    <span className="font-bold text-slate-800">
                      {user.employmentStartDate ? new Date(user.employmentStartDate).toLocaleDateString() : 'Active Member'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ── Tab 2: Edit Personal Details ── */}
        <TabsContent value="edit">
          <form onSubmit={handleUpdateProfile}>
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
                <CardTitle className="text-sm font-bold text-slate-900">Personal Contact Information</CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Update your contact phone number and display name for Rajanodes communications.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">First Name *</Label>
                    <Input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="h-9 rounded-xl text-xs border-slate-200"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Last Name *</Label>
                    <Input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="h-9 rounded-xl text-xs border-slate-200"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Corporate Email (read-only)</Label>
                    <Input
                      value={user.email}
                      readOnly
                      className="h-9 rounded-xl text-xs border-slate-200 bg-slate-50 text-slate-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Mobile Phone Number</Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+977-9800000000"
                      className="h-9 rounded-xl text-xs border-slate-200"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs font-semibold text-slate-700">Avatar Image URL (optional)</Label>
                    <Input
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      placeholder="https://..."
                      className="h-9 rounded-xl text-xs border-slate-200"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
                <Button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white font-semibold text-xs shadow-xs cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 mr-1.5" /> Save Profile Details
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        {/* ── Tab 3: Security & Self Password Reset ── */}
        <TabsContent value="security">
          <form onSubmit={handleChangePassword} className="max-w-xl">
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#0b1f3a]" /> Change Account Password
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Update your authentication password to maintain workplace account security.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Current Password (optional)</Label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">New Password *</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="h-9 rounded-xl text-xs border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Confirm New Password *</Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password"
                    className="h-9 rounded-xl text-xs border-slate-200"
                    required
                  />
                </div>
              </CardContent>

              <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
                <Button
                  type="submit"
                  disabled={isPending || !newPassword}
                  className="rounded-xl bg-[#0b1f3a] hover:bg-[#071628] text-white font-semibold text-xs shadow-xs cursor-pointer"
                >
                  <Key className="h-3.5 w-3.5 mr-1.5" /> Update My Password
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
