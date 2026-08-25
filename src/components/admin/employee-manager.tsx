'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  UserPlus,
  Upload,
  Search,
  Filter,
  MoreHorizontal,
  Building2,
  MapPin,
  CheckCircle2,
  XCircle,
  Download,
  FileSpreadsheet,
  Trash2,
  Eye,
  Lock,
  Unlock,
  AlertTriangle,
  Loader2,
  Shield,
  Briefcase,
  Mail,
  Phone,
  User,
  Sparkles,
} from 'lucide-react';
import {
  createEmployeeAction,
  bulkImportEmployeesAction,
  deactivateEmployeeAction,
  reactivateEmployeeAction,
} from '@/actions/user.actions';
import { Role, EmploymentStatus } from '@/generated/prisma/enums';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { PaginationControls } from '@/components/ui/pagination-controls';

interface EmployeeManagerProps {
  initialEmployees?: any[];
  employees?: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    jobTitle?: string | null;
    role: Role;
    employmentStatus: EmploymentStatus;
    avatar?: string | null;
    employeeId?: string | null;
    department?: { id: string; name: string } | null;
    location?: { id: string; name: string } | null;
    manager?: { id: string; firstName: string; lastName: string } | null;
    enrollments?: Array<{ id: string; status: string; progress: number }>;
  }>;
  departments: Array<{ id: string; name: string }>;
  locations: Array<{ id: string; name: string }>;
  managers: Array<{ id: string; firstName: string; lastName: string; jobTitle?: string | null }>;
  totalEmployees?: number;
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
  companyId?: string;
}

export function EmployeeManager({
  initialEmployees,
  employees: passedEmployees,
  departments,
  locations,
  managers,
  totalEmployees = 0,
  totalPages = 1,
  currentPage = 1,
  pageSize = 50,
  companyId,
}: EmployeeManagerProps) {
  const employees = initialEmployees || passedEmployees || [];
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialDept = searchParams?.get('departmentId') || 'ALL';
  const initialSearch = searchParams?.get('search') || '';
  const initialStatus = searchParams?.get('status') || 'ALL';

  const [isPending, startTransition] = useTransition();

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [departmentFilter, setDepartmentFilter] = useState<string>(initialDept);
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);

  // Single Add Employee Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [password, setPassword] = useState('Employee123!');
  const [employeeId, setEmployeeId] = useState('');
  const [departmentId, setDepartmentId] = useState<string>(departments[0]?.id || '');
  const [locationId, setLocationId] = useState<string>(locations[0]?.id || '');
  const [managerId, setManagerId] = useState<string>('');
  const [role, setRole] = useState<Role>(Role.EMPLOYEE);

  // Bulk CSV Modal State
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvText, setCsvText] = useState('');

  const pushFilters = (overrides: {
    search?: string;
    departmentId?: string;
    status?: string;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    const search = overrides.search ?? searchQuery;
    const dept = overrides.departmentId ?? departmentFilter;
    const status = overrides.status ?? statusFilter;
    const page = overrides.page ?? 1;
    if (search.trim()) params.set('search', search.trim());
    if (dept && dept !== 'ALL') params.set('departmentId', dept);
    if (status && status !== 'ALL') params.set('status', status);
    params.set('page', String(page));
    startTransition(() => {
      router.push(`/admin/employees?${params.toString()}`);
    });
  };

  // Selected Department, Location, and Manager names for Select labels
  const selectedDeptName = departments.find((d) => d.id === departmentId)?.name || 'Select Department';
  const selectedLocName = locations.find((l) => l.id === locationId)?.name || 'Select Location';
  const selectedManagerName = managers.find((m) => m.id === managerId)
    ? `${managers.find((m) => m.id === managerId)?.firstName} ${managers.find((m) => m.id === managerId)?.lastName}`
    : 'No Manager (Direct)';
  const selectedFilterDeptName = departmentFilter === 'ALL'
    ? 'All Departments'
    : departments.find((d) => d.id === departmentFilter)?.name || 'All Departments';

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      toast.error('First Name, Last Name, and Email are mandatory.');
      return;
    }

    startTransition(async () => {
      const res = await createEmployeeAction({
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        jobTitle: jobTitle || undefined,
        password,
        role,
        departmentId: departmentId || undefined,
        locationId: locationId || undefined,
        managerId: managerId || undefined,
        employeeId: employeeId || undefined,
      });

      if (res.success) {
        toast.success(`Employee ${firstName} ${lastName} onboarded successfully!`);
        setAddModalOpen(false);
        // Reset form
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setJobTitle('');
        setEmployeeId('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create employee');
      }
    });
  };

  // CSV File Parse & Upload
  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setCsvText(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleBulkImport = async () => {
    if (!csvText.trim()) {
      toast.error('Please upload a CSV file or paste CSV rows.');
      return;
    }

    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
      toast.error('CSV must contain a header row and at least one employee row.');
      return;
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const rows: Array<Record<string, string>> = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
      if (values.length >= 3) {
        const row: Record<string, string> = {};
        headers.forEach((h, idx) => {
          row[h] = values[idx] || '';
        });
        rows.push(row);
      }
    }

    startTransition(async () => {
      const res: any = await bulkImportEmployeesAction(rows);
      if (res && res.success) {
        toast.success(`Import completed: ${res.imported} employees created.`);
        if (res.failed > 0) {
          toast.warning(`${res.failed} rows had issues.`);
        }
        setCsvModalOpen(false);
        setCsvFile(null);
        setCsvText('');
        router.refresh();
      } else {
        toast.error(res?.error || 'Bulk import failed');
      }
    });
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Deactivate ${name}? They will lose access to training portal.`)) return;
    startTransition(async () => {
      const res = await deactivateEmployeeAction(id);
      if (res.success) {
        toast.success(`${name} deactivated`);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to deactivate');
      }
    });
  };

  const handleReactivate = async (id: string, name: string) => {
    startTransition(async () => {
      const res = await reactivateEmployeeAction(id);
      if (res.success) {
        toast.success(`${name} reactivated`);
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to reactivate');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
              Workforce Directory
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Employee Directory ({(totalEmployees || employees.length).toLocaleString()})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage Rajanodes staff, configure supervisor roles, and assign training curriculums.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* CSV Bulk Import Dialog */}
          <Dialog open={csvModalOpen} onOpenChange={setCsvModalOpen}>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm" className="text-xs font-semibold rounded-xl border-slate-200 bg-white hover:bg-slate-50 shadow-2xs cursor-pointer">
                  <Upload className="h-3.5 w-3.5 mr-1 text-slate-500" /> Bulk CSV Import
                </Button>
              }
            />
            <DialogContent className="sm:max-w-xl bg-white rounded-lg border-slate-200">
              <DialogHeader>
                <DialogTitle className="text-base font-bold text-slate-900">Bulk Import Employees via CSV</DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Upload a standard employee CSV file with headers: <code>firstName,lastName,email,jobTitle,department,employeeId</code>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:bg-slate-50/50 transition-colors">
                  <FileSpreadsheet className="h-8 w-8 mx-auto text-[#c8102e] mb-2" />
                  <p className="text-xs font-bold text-slate-800">Click to select CSV file or drag and drop</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">UTF-8 formatted .csv file</p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCsvFileChange}
                    className="mt-3 text-xs mx-auto block file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:bg-red-50 file:text-[#c8102e] file:font-semibold cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Or Paste Raw CSV Data</Label>
                  <textarea
                    rows={4}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    placeholder="firstName,lastName,email,jobTitle,department,employeeId&#10;Rabin,Thapa,rabin.t@rajanodes.com,NOC Engineer,NOC,DH-101"
                    className="w-full text-xs font-mono p-3 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white"
                  />
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button variant="outline" size="sm" onClick={() => setCsvModalOpen(false)} className="rounded-xl text-xs">
                  Cancel
                </Button>
                <Button size="sm" onClick={handleBulkImport} disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold">
                  {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                  Import Employees
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ── Add Employee Dialog (Attractive, Rectangular, Human-Crafted) ── */}
          <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
            <DialogTrigger
              render={
                <Button size="sm" className="text-xs font-semibold rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white shadow-xs cursor-pointer">
                  <UserPlus className="h-3.5 w-3.5 mr-1" /> Add Employee
                </Button>
              }
            />
            <DialogContent className="sm:max-w-xl bg-white rounded-lg border-slate-200 overflow-hidden p-0">
              <div className="h-2 bg-gradient-to-r from-[#c8102e] via-[#f59e0b] to-[#0b1f3a]" />
              <div className="p-6">
                <DialogHeader className="pb-3 border-b border-slate-100">
                  <DialogTitle className="text-base font-bold text-slate-900">Add New Rajanodes Employee</DialogTitle>
                  <DialogDescription className="text-xs text-slate-500">
                    Create an employee profile. Department-specific onboarding courses and supervisor tagging will apply automatically.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateEmployee} className="space-y-4 pt-4">
                  {/* Basic Personal Details */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      1. Personal & Contact Details
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">First Name *</Label>
                        <Input
                          placeholder="e.g. Ramesh"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="h-9 rounded-xl text-xs border-slate-200"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Last Name *</Label>
                        <Input
                          placeholder="e.g. Adhikari"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="h-9 rounded-xl text-xs border-slate-200"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Corporate Email Address *</Label>
                        <Input
                          type="email"
                          placeholder="ramesh.adhikari@rajanodes.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-9 rounded-xl text-xs border-slate-200"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Employee ID</Label>
                        <Input
                          placeholder="e.g. DH-0088"
                          value={employeeId}
                          onChange={(e) => setEmployeeId(e.target.value)}
                          className="h-9 rounded-xl text-xs border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Job Title / Designation</Label>
                        <Input
                          placeholder="e.g. FTTH Technician"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          className="h-9 rounded-xl text-xs border-slate-200"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Initial Login Password *</Label>
                        <Input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="h-9 rounded-xl text-xs border-slate-200"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Workplace & Department Assignment */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      2. Department, Location & Supervisor Scope
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Department *</Label>
                        <Select value={departmentId} onValueChange={(val: any) => setDepartmentId(val || '')}>
                          <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                            <SelectValue placeholder="Select Department">
                              {selectedDeptName}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map((d) => (
                              <SelectItem key={d.id} value={d.id} className="text-xs">
                                {d.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Location / Branch Site *</Label>
                        <Select value={locationId} onValueChange={(val: any) => setLocationId(val || '')}>
                          <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                            <SelectValue placeholder="Select Location">
                              {selectedLocName}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {locations.map((l) => (
                              <SelectItem key={l.id} value={l.id} className="text-xs">
                                {l.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">Reports To (Line Manager)</Label>
                        <Select value={managerId} onValueChange={(val: any) => setManagerId(val || '')}>
                          <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                            <SelectValue placeholder="Select Manager">
                              {selectedManagerName}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="" className="text-xs">No Manager (Direct)</SelectItem>
                            {managers.map((m) => (
                              <SelectItem key={m.id} value={m.id} className="text-xs">
                                {m.firstName} {m.lastName} ({m.jobTitle || 'Supervisor'})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">System Role *</Label>
                        <Select
                          value={role}
                          onValueChange={(val: any) => setRole(val as Role)}
                        >
                          <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                            <SelectValue>
                              {role === Role.EMPLOYEE ? '👤 Employee (Learner)' :
                               role === Role.MANAGER ? '👔 Manager / Supervisor' :
                               role === Role.TRAINER ? '📚 Trainer' :
                               role === Role.COMPANY_ADMIN ? '🏢 Company Admin' :
                               role.replace('_', ' ')}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={Role.EMPLOYEE} className="text-xs">👤 Employee (Learner)</SelectItem>
                            <SelectItem value={Role.MANAGER} className="text-xs">👔 Manager / Supervisor (HOD)</SelectItem>
                            <SelectItem value={Role.TRAINER} className="text-xs">📚 Trainer (Course Author)</SelectItem>
                            <SelectItem value={Role.COMPANY_ADMIN} className="text-xs">🏢 Company Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <DialogFooter className="pt-3 border-t border-slate-100">
                    <Button type="button" variant="outline" size="sm" onClick={() => setAddModalOpen(false)} className="rounded-xl text-xs">
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold shadow-xs">
                      {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                      Create Profile
                    </Button>
                  </DialogFooter>
                </form>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card className="border border-slate-200/90 shadow-2xs p-4 bg-white rounded-lg">
        <form
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            pushFilters({ page: 1 });
          }}
        >
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Search by staff name, email, or employee ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-9 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Select
              value={departmentFilter}
              onValueChange={(val: any) => {
                const next = val || 'ALL';
                setDepartmentFilter(next);
                pushFilters({ departmentId: next, page: 1 });
              }}
            >
              <SelectTrigger className="text-xs h-9 w-full sm:w-44 rounded-xl border-slate-200 bg-white">
                <SelectValue placeholder="All Departments">
                  {selectedFilterDeptName}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs font-semibold">All Departments</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id} className="text-xs">
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(val: any) => {
                const next = val || 'ALL';
                setStatusFilter(next);
                pushFilters({ status: next, page: 1 });
              }}
            >
              <SelectTrigger className="text-xs h-9 w-full sm:w-32 rounded-xl border-slate-200 bg-white">
                <SelectValue placeholder="All Status">
                  {statusFilter === 'ALL' ? 'All Status' : statusFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs font-semibold">All Status</SelectItem>
                <SelectItem value={EmploymentStatus.ACTIVE} className="text-xs">Active</SelectItem>
                <SelectItem value={EmploymentStatus.INACTIVE} className="text-xs">Inactive</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" size="sm" variant="outline" className="h-9 rounded-xl text-xs font-semibold">
              Search
            </Button>
          </div>
        </form>
      </Card>

      {/* Employee Data Table */}
      <Card className="border border-slate-200/90 shadow-2xs overflow-hidden bg-white rounded-lg">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-100">
              <TableHead className="text-xs font-bold text-slate-700">Employee</TableHead>
              <TableHead className="text-xs font-bold text-slate-700 hidden md:table-cell">Department & Title</TableHead>
              <TableHead className="text-xs font-bold text-slate-700">Role</TableHead>
              <TableHead className="text-xs font-bold text-slate-700 hidden lg:table-cell">Manager</TableHead>
              <TableHead className="text-xs font-bold text-slate-700">Status</TableHead>
              <TableHead className="text-xs font-bold text-slate-700 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-xs text-slate-400">
                  No staff members found matching criteria.
                </TableCell>
              </TableRow>
            ) : (
              employees.map((emp) => (
                <TableRow key={emp.id} className="hover:bg-slate-50/60 border-b border-slate-100 transition-colors">
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 border border-slate-200">
                        <AvatarImage src={emp.avatar || ''} />
                        <AvatarFallback className="text-xs font-bold bg-gradient-to-br from-[#c8102e] to-[#0b1f3a] text-white">
                          {emp.firstName[0]}
                          {emp.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Link
                          href={`/admin/employees/${emp.id}`}
                          className="font-bold text-xs text-slate-900 hover:text-[#c8102e] transition-colors"
                        >
                          {emp.firstName} {emp.lastName}
                        </Link>
                        <p className="text-[11px] text-slate-400 font-mono">{emp.email}</p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-xs hidden md:table-cell">
                    <p className="font-semibold text-slate-800">{emp.jobTitle || 'Staff'}</p>
                    <p className="text-[11px] text-slate-500">
                      <strong className="text-slate-700">{emp.department?.name || 'Unassigned'}</strong> • {emp.location?.name || 'HQ'}
                    </p>
                  </TableCell>

                  <TableCell>
                    <Badge className={`text-[10px] font-bold ${
                      emp.role === Role.SUPER_ADMIN ? 'bg-red-50 text-red-700 border-red-200' :
                      emp.role === Role.COMPANY_ADMIN ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                      emp.role === Role.MANAGER ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      emp.role === Role.TRAINER ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'
                    }`}>
                      {emp.role.replace('_', ' ')}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-xs text-slate-600 font-medium hidden lg:table-cell">
                    {emp.manager ? `${emp.manager.firstName} ${emp.manager.lastName}` : '—'}
                  </TableCell>

                  <TableCell>
                    <Badge
                      className={`text-[10px] font-bold ${
                        emp.employmentStatus === EmploymentStatus.ACTIVE
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {emp.employmentStatus}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-48 rounded-xl p-1 shadow-lg border-slate-200 bg-white">
                        <DropdownMenuItem className="rounded-lg text-xs py-2 cursor-pointer">
                          <Link href={`/admin/employees/${emp.id}`} className="flex items-center gap-2 w-full text-slate-700">
                            <Eye className="h-3.5 w-3.5 text-slate-400" />
                            <span>View Training & Profile</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1 bg-slate-100" />
                        {emp.employmentStatus === EmploymentStatus.ACTIVE ? (
                          <DropdownMenuItem
                            onClick={() => handleDeactivate(emp.id, `${emp.firstName} ${emp.lastName}`)}
                            className="rounded-lg text-xs py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Lock className="h-3.5 w-3.5 mr-2" /> Deactivate Staff
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => handleReactivate(emp.id, `${emp.firstName} ${emp.lastName}`)}
                            className="rounded-lg text-xs py-2 text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <Unlock className="h-3.5 w-3.5 mr-2" /> Reactivate Staff
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <div className="px-4 pb-4">
          <PaginationControls
            page={currentPage}
            totalPages={totalPages}
            total={totalEmployees}
            pageSize={pageSize}
            basePath="/admin/employees"
            query={{
              search: searchQuery || undefined,
              departmentId: departmentFilter !== 'ALL' ? departmentFilter : undefined,
              status: statusFilter !== 'ALL' ? statusFilter : undefined,
            }}
          />
        </div>
      </Card>
    </div>
  );
}
