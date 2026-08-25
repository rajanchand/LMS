'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Zap,
  Plus,
  Play,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Layers,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
  Filter,
  Sliders,
  Bell,
  Mail,
  Loader2,
} from 'lucide-react';
import {
  createAutomationAction,
  toggleAutomationAction,
  deleteAutomationAction,
  testRunAutomationAction,
} from '@/actions/automation.actions';
import { TriggerType, ActionType, LogicGate } from '@/generated/prisma/enums';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

interface AutomationHubProps {
  automations: any[];
  logs: any[];
  courses: any[];
  learningPaths: any[];
  departments: any[];
  companyId: string;
}

export function AutomationHub({
  automations,
  logs,
  courses,
  learningPaths,
  departments,
  companyId,
}: AutomationHubProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New Automation Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [triggerType, setTriggerType] = useState<TriggerType>(TriggerType.EMPLOYEE_CREATED);

  const [conditions, setConditions] = useState<
    Array<{ field: string; operator: string; value: string; logicGate: LogicGate }>
  >([{ field: 'department', operator: 'equals', value: 'IT', logicGate: LogicGate.AND }]);

  const [actions, setActions] = useState<
    Array<{ actionType: ActionType; config: Record<string, any> }>
  >([
    { actionType: ActionType.ASSIGN_COURSE, config: { courseId: courses[0]?.id || '', dueInDays: 14 } },
  ]);

  const handleAddCondition = () => {
    setConditions([
      ...conditions,
      { field: 'department', operator: 'equals', value: '', logicGate: LogicGate.AND },
    ]);
  };

  const handleRemoveCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const handleAddAction = () => {
    setActions([
      ...actions,
      { actionType: ActionType.SEND_NOTIFICATION, config: { title: 'Notification', message: 'Welcome to your training.' } },
    ]);
  };

  const handleRemoveAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const handleCreateAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Workflow name is required');
      return;
    }

    startTransition(async () => {
      const res = await createAutomationAction({
        name,
        description,
        triggerType,
        conditions,
        actions,
      });

      if (res.success) {
        toast.success(`Automation "${name}" created!`);
        setCreateModalOpen(false);
        setName('');
        setDescription('');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to create automation');
      }
    });
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const res = await toggleAutomationAction(id, !currentStatus);
      if (res.success) {
        toast.success(`Workflow ${!currentStatus ? 'enabled' : 'disabled'}`);
        router.refresh();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete automation "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteAutomationAction(id);
      if (res.success) {
        toast.success('Automation deleted');
        router.refresh();
      }
    });
  };

  const handleTestRun = async (tType: TriggerType) => {
    startTransition(async () => {
      const res = await testRunAutomationAction(tType);
      if (res.success) {
        toast.success(`Test executed! ${res.runsCount} automation(s) triggered.`);
        router.refresh();
      } else {
        toast.error(res.error || 'Test run failed');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Automation Engine</h1>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-semibold">
              TRIGGER → CONDITION → ACTION
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Build no-code rule workflows for automated course enrolment, escalation, and certificate delivery.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
            <DialogTrigger
              render={
                <Button size="sm" className="text-xs font-semibold shadow-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Create Automation
                </Button>
              }
            />
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>New Automation Workflow</DialogTitle>
                <DialogDescription className="text-xs">
                  Construct a visual trigger rule to automate employee training lifecycle actions.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreateAutomation} className="space-y-5 py-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Automation Name *</Label>
                    <Input
                      placeholder="e.g. IT Department Onboarding Rule"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Description</Label>
                    <Input
                      placeholder="e.g. Assigns IT Induction when employee joins"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>

                {/* Step 1: WHEN Trigger */}
                <div className="p-4 rounded-xl border bg-primary/5 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-primary uppercase tracking-wider">
                    <Zap className="h-4 w-4" /> 1. WHEN (Trigger Event)
                  </div>
                  <Select
                    value={triggerType}
                    onValueChange={(val: any) => setTriggerType(val as TriggerType)}
                  >
                    <SelectTrigger className="text-xs bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={TriggerType.EMPLOYEE_CREATED} className="text-xs">
                        Employee Created (New Hire)
                      </SelectItem>
                      <SelectItem value={TriggerType.EMPLOYEE_DEPARTMENT_CHANGED} className="text-xs">
                        Employee Department Changed
                      </SelectItem>
                      <SelectItem value={TriggerType.COURSE_COMPLETED} className="text-xs">
                        Course Completed
                      </SelectItem>
                      <SelectItem value={TriggerType.QUIZ_FAILED} className="text-xs">
                        Quiz / Assessment Failed
                      </SelectItem>
                      <SelectItem value={TriggerType.COURSE_OVERDUE} className="text-xs">
                        Course Deadline Overdue
                      </SelectItem>
                      <SelectItem value={TriggerType.CERTIFICATE_ISSUED} className="text-xs">
                        Certificate Issued
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Step 2: IF Conditions */}
                <div className="p-4 rounded-xl border bg-muted/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-xs text-foreground uppercase tracking-wider">
                      <Filter className="h-4 w-4 text-amber-600" /> 2. IF (Conditions / Filters)
                    </div>
                    <Button type="button" size="sm" variant="ghost" onClick={handleAddCondition} className="h-6 text-xs text-primary">
                      + Add Condition
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {conditions.map((cond, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        {idx > 0 && (
                          <Select
                            value={cond.logicGate}
                            onValueChange={(val: any) => {
                              const next = [...conditions];
                              next[idx].logicGate = val as LogicGate;
                              setConditions(next);
                            }}
                          >
                            <SelectTrigger className="w-20 text-xs bg-background h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={LogicGate.AND} className="text-xs">AND</SelectItem>
                              <SelectItem value={LogicGate.OR} className="text-xs">OR</SelectItem>
                            </SelectContent>
                          </Select>
                        )}

                        <Select
                          value={cond.field}
                          onValueChange={(val: any) => {
                            const next = [...conditions];
                            next[idx].field = val;
                            setConditions(next);
                          }}
                        >
                          <SelectTrigger className="w-36 text-xs bg-background h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="department" className="text-xs">Department</SelectItem>
                            <SelectItem value="jobTitle" className="text-xs">Job Title</SelectItem>
                            <SelectItem value="employmentStatus" className="text-xs">Employment Status</SelectItem>
                            <SelectItem value="role" className="text-xs">Role</SelectItem>
                          </SelectContent>
                        </Select>

                        <Select
                          value={cond.operator}
                          onValueChange={(val: any) => {
                            const next = [...conditions];
                            next[idx].operator = val;
                            setConditions(next);
                          }}
                        >
                          <SelectTrigger className="w-28 text-xs bg-background h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="equals" className="text-xs">Equals</SelectItem>
                            <SelectItem value="not_equals" className="text-xs">Not Equals</SelectItem>
                            <SelectItem value="contains" className="text-xs">Contains</SelectItem>
                          </SelectContent>
                        </Select>

                        <Input
                          placeholder="Value (e.g. IT)"
                          value={cond.value}
                          onChange={(e) => {
                            const next = [...conditions];
                            next[idx].value = e.target.value;
                            setConditions(next);
                          }}
                          className="text-xs h-8 flex-1"
                        />

                        {conditions.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleRemoveCondition(idx)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step 3: THEN Actions */}
                <div className="p-4 rounded-xl border bg-emerald-500/5 border-emerald-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-xs text-emerald-600 uppercase tracking-wider">
                      <Sparkles className="h-4 w-4" /> 3. THEN (Automated Actions)
                    </div>
                    <Button type="button" size="sm" variant="ghost" onClick={handleAddAction} className="h-6 text-xs text-emerald-600">
                      + Add Action
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {actions.map((act, idx) => (
                      <div key={idx} className="p-3 rounded-lg border bg-background space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <Select
                            value={act.actionType}
                            onValueChange={(val: any) => {
                              const next = [...actions];
                              next[idx].actionType = val as ActionType;
                              setActions(next);
                            }}
                          >
                            <SelectTrigger className="w-48 text-xs h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ActionType.ASSIGN_COURSE} className="text-xs">Assign Course</SelectItem>
                              <SelectItem value={ActionType.ASSIGN_LEARNING_PATH} className="text-xs">Assign Learning Path</SelectItem>
                              <SelectItem value={ActionType.SEND_NOTIFICATION} className="text-xs">Send Notification</SelectItem>
                              <SelectItem value={ActionType.NOTIFY_MANAGER} className="text-xs">Notify Manager</SelectItem>
                              <SelectItem value={ActionType.NOTIFY_HR} className="text-xs">Escalate to HR</SelectItem>
                            </SelectContent>
                          </Select>

                          {actions.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => handleRemoveAction(idx)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>

                        {act.actionType === ActionType.ASSIGN_COURSE && (
                          <div className="grid grid-cols-2 gap-2">
                            <Select
                              value={act.config?.courseId}
                              onValueChange={(val: any) => {
                                const next = [...actions];
                                next[idx].config = { ...next[idx].config, courseId: val };
                                setActions(next);
                              }}
                            >
                              <SelectTrigger className="text-xs h-8">
                                <SelectValue placeholder="Select Course" />
                              </SelectTrigger>
                              <SelectContent>
                                {courses.map((c) => (
                                  <SelectItem key={c.id} value={c.id} className="text-xs">
                                    {c.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            <Input
                              type="number"
                              placeholder="Due in days (e.g. 14)"
                              value={act.config?.dueInDays || 14}
                              onChange={(e) => {
                                const next = [...actions];
                                next[idx].config = { ...next[idx].config, dueInDays: Number(e.target.value) };
                                setActions(next);
                              }}
                              className="text-xs h-8"
                            />
                          </div>
                        )}

                        {act.actionType === ActionType.ASSIGN_LEARNING_PATH && (
                          <Select
                            value={act.config?.learningPathId}
                            onValueChange={(val: any) => {
                              const next = [...actions];
                              next[idx].config = { ...next[idx].config, learningPathId: val };
                              setActions(next);
                            }}
                          >
                            <SelectTrigger className="text-xs h-8">
                              <SelectValue placeholder="Select Learning Path" />
                            </SelectTrigger>
                            <SelectContent>
                              {learningPaths.map((lp) => (
                                <SelectItem key={lp.id} value={lp.id} className="text-xs">
                                  {lp.title}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}

                        {(act.actionType === ActionType.SEND_NOTIFICATION ||
                          act.actionType === ActionType.NOTIFY_MANAGER ||
                          act.actionType === ActionType.NOTIFY_HR) && (
                          <Input
                            placeholder="Notification message..."
                            value={act.config?.message || ''}
                            onChange={(e) => {
                              const next = [...actions];
                              next[idx].config = { ...next[idx].config, message: e.target.value };
                              setActions(next);
                            }}
                            className="text-xs h-8"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setCreateModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={isPending} className="font-semibold">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Deploy Automation Rule
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tabs: Active Workflows vs Execution Logs */}
      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="workflows" className="text-xs font-semibold">
            <Zap className="h-3.5 w-3.5 mr-1.5" /> Active Rules ({automations.length})
          </TabsTrigger>
          <TabsTrigger value="logs" className="text-xs font-semibold">
            <Clock className="h-3.5 w-3.5 mr-1.5" /> Execution Logs ({logs.length})
          </TabsTrigger>
        </TabsList>

        {/* Workflows Tab */}
        <TabsContent value="workflows" className="space-y-4">
          {automations.length === 0 ? (
            <Card className="border border-dashed p-12 text-center">
              <Zap className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
              <h3 className="font-semibold text-sm">No automations configured</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Create automation workflows to eliminate manual training assignment overhead.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {automations.map((auto) => (
                <Card key={auto.id} className="border shadow-2xs flex flex-col justify-between">
                  <CardHeader className="p-5 pb-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        Trigger: {auto.triggerType.replace(/_/g, ' ')}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={auto.enabled}
                          onCheckedChange={() => handleToggle(auto.id, auto.enabled)}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(auto.id, auto.name)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-base font-bold">{auto.name}</CardTitle>
                    <CardDescription className="text-xs mt-1">{auto.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="p-5 pt-0 space-y-3">
                    {/* Conditions preview */}
                    <div className="p-2.5 rounded-lg bg-muted/30 text-xs space-y-1">
                      <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block">
                        Rules ({auto.conditions.length} Conditions • {auto.actions.length} Actions)
                      </span>
                      {auto.conditions.map((c: any, idx: number) => (
                        <div key={c.id} className="text-muted-foreground">
                          {idx > 0 ? `${c.logicGate} ` : 'IF '}
                          <span className="font-semibold text-foreground">{c.field}</span> {c.operator}{' '}
                          <span className="font-semibold text-primary">"{c.value}"</span>
                        </div>
                      ))}
                      {auto.actions.map((a: any) => (
                        <div key={a.id} className="text-emerald-700 dark:text-emerald-400 font-medium">
                          THEN → {a.actionType.replace(/_/g, ' ')}
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                      <span>{auto._count?.runs || 0} Runs ({auto.successCount} Success)</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-primary font-semibold hover:bg-primary/10"
                        onClick={() => handleTestRun(auto.triggerType)}
                      >
                        <Play className="h-3 w-3 mr-1" /> Test Trigger
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Execution Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          <Card className="border shadow-2xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Workflow</TableHead>
                  <TableHead className="text-xs">Trigger Event</TableHead>
                  <TableHead className="text-xs">Affected User</TableHead>
                  <TableHead className="text-xs">Duration</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">
                      No automation logs recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-semibold text-xs py-3">
                        {log.automation.name}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {log.triggerEvent.replace(/_/g, ' ')}
                      </TableCell>
                      <TableCell className="text-xs">
                        {log.user ? `${log.user.firstName} ${log.user.lastName}` : <span className="text-muted-foreground">System</span>}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {log.duration ? `${log.duration}ms` : 'Instant'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={log.status === 'SUCCESS' ? 'outline' : 'destructive'}
                          className={`text-[10px] ${
                            log.status === 'SUCCESS' ? 'text-emerald-600 border-emerald-600 bg-emerald-50' : ''
                          }`}
                        >
                          {log.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(log.executedAt).toLocaleString()}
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
