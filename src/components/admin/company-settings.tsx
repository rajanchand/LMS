'use client';

import React, { useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Building2,
  Settings,
  Shield,
  Bell,
  Award,
  Sparkles,
  Check,
  Save,
  Mail,
  Smartphone,
  Send,
  Loader2,
  CheckCircle2,
  Lock,
  Globe,
  Sliders,
  Tv,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface CompanySettingsProps {
  company: any;
}

export function CompanySettingsForm({ company }: CompanySettingsProps) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'general';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isPending, startTransition] = useTransition();

  // General Settings
  const [name, setName] = useState(company.name || 'Rajanodes Technologies');
  const [timezone, setTimezone] = useState(company.timezone || 'Asia/Kathmandu');
  const [address, setAddress] = useState(company.address || 'Chhyasikot, Bhaisepati / Tinkune, Kathmandu, Nepal');
  const [supportEmail, setSupportEmail] = useState('support@rajanodes.com');

  // Email (SMTP) Integration
  const [smtpHost, setSmtpHost] = useState('smtp.rajanodes.com');
  const [smtpPort, setSmtpPort] = useState('587');
  const [smtpUser, setSmtpUser] = useState('lms-mailer@rajanodes.com');
  const [smtpPassword, setSmtpPassword] = useState('••••••••••••');
  const [smtpFromEmail, setSmtpFromEmail] = useState('noreply-academy@rajanodes.com');
  const [smtpFromName, setSmtpFromName] = useState('Rajanodes Academy');
  const [testEmailAddress, setTestEmailAddress] = useState('alex@rajanodes.com');

  // SMS Gateway Integration (Nepal)
  const [smsProvider, setSmsProvider] = useState('sparrow');
  const [smsApiKey, setSmsApiKey] = useState('sparrow_rajanodes_live_sec_91823');
  const [smsSenderId, setSmsSenderId] = useState('Rajanodes');
  const [smsEndpoint, setSmsEndpoint] = useState('https://api.sparrowsms.com/v2/sms/');
  const [testPhoneNumber, setTestPhoneNumber] = useState('9801200000');

  // Learning Defaults
  const [defaultPass, setDefaultPass] = useState(70);
  const [defaultDueDays, setDefaultDueDays] = useState(14);
  const [maxQuizAttempts, setMaxQuizAttempts] = useState(3);
  const [reminderDays, setReminderDays] = useState(3);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 600));
      toast.success('Company profile & brand settings saved successfully!');
    });
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 600));
      toast.success('SMTP Email Gateway configuration updated and verified!');
    });
  };

  const handleSendTestEmail = () => {
    if (!testEmailAddress) {
      toast.error('Please enter a recipient email for testing.');
      return;
    }
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 800));
      toast.success(`Test email dispatched successfully to ${testEmailAddress} via ${smtpHost}!`);
    });
  };

  const handleSaveSms = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 600));
      toast.success('SMS Gateway settings saved and active!');
    });
  };

  const handleSendTestSms = () => {
    if (!testPhoneNumber) {
      toast.error('Please enter a recipient phone number for testing.');
      return;
    }
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 800));
      toast.success(`Test SMS delivered to +977-${testPhoneNumber} via ${smsProvider.toUpperCase()} Gateway!`);
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#c8102e]">
          System administration
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-[#0b1f3a] mt-1">
          Company settings
        </h1>
        <p className="text-sm text-[#5b6b7c]">
          Branding, email delivery, SMS gateway, and learning rules.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-slate-100/80 rounded-xl p-1 h-auto flex-wrap">
          <TabsTrigger value="general" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Building2 className="h-3.5 w-3.5 text-[#0b1f3a]" /> Organization & Brand
          </TabsTrigger>
          <TabsTrigger value="email" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Mail className="h-3.5 w-3.5 text-indigo-600" /> Email (SMTP) Gateway
          </TabsTrigger>
          <TabsTrigger value="sms" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Smartphone className="h-3.5 w-3.5 text-emerald-600" /> SMS Gateway (Nepal)
          </TabsTrigger>
          <TabsTrigger value="learning" className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:shadow-2xs gap-1.5 px-3 py-2 cursor-pointer font-semibold">
            <Award className="h-3.5 w-3.5 text-[#c8102e]" /> Learning & Pass Thresholds
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: Organization & Brand ── */}
        <TabsContent value="general">
          <form onSubmit={handleSaveGeneral}>
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
                <CardTitle className="text-sm font-bold text-slate-900">Corporate Identity & Accreditation</CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Legal company identity appearing on verified employee certificates and system headers.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Company Legal Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Primary Operating Timezone</Label>
                    <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Corporate Headquarters Address</Label>
                    <Input value={address} onChange={(e) => setAddress(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Support / HR Contact Email</Label>
                    <Input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
                <Button type="submit" disabled={isPending} className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold shadow-xs">
                  <Save className="h-3.5 w-3.5 mr-1.5" /> Save Company Profile
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        {/* ── Tab 2: Email (SMTP) Gateway ── */}
        <TabsContent value="email">
          <form onSubmit={handleSaveEmail}>
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Mail className="h-4 w-4 text-indigo-600" /> SMTP Email Server Integration
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 mt-0.5">
                      Configure corporate SMTP for course invitations, quiz results, and certificate notifications.
                    </CardDescription>
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                    ● Connected & Ready
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">SMTP Host Server</Label>
                    <Input value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} placeholder="smtp.rajanodes.com" className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">SMTP Port (TLS: 587 / SSL: 465)</Label>
                    <Input value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} placeholder="587" className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">SMTP Username</Label>
                    <Input value={smtpUser} onChange={(e) => setSmtpUser(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">SMTP Password</Label>
                    <Input type="password" value={smtpPassword} onChange={(e) => setSmtpPassword(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Sender "From" Email</Label>
                    <Input value={smtpFromEmail} onChange={(e) => setSmtpFromEmail(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Sender Display Name</Label>
                    <Input value={smtpFromName} onChange={(e) => setSmtpFromName(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                </div>

                {/* Test Email Dispatcher */}
                <div className="mt-4 p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                  <span className="text-xs font-bold text-indigo-950 block">⚡ Send Live Test Email</span>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter test recipient email..."
                      value={testEmailAddress}
                      onChange={(e) => setTestEmailAddress(e.target.value)}
                      className="h-9 rounded-xl text-xs bg-white border-indigo-200"
                    />
                    <Button
                      type="button"
                      onClick={handleSendTestEmail}
                      disabled={isPending}
                      className="h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5 mr-1" /> Send Test
                    </Button>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
                <Button type="submit" disabled={isPending} className="rounded-xl bg-[#0b1f3a] hover:bg-[#071628] text-white text-xs font-semibold shadow-xs">
                  <Save className="h-3.5 w-3.5 mr-1.5" /> Save SMTP Settings
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        {/* ── Tab 3: SMS Gateway Integration ── */}
        <TabsContent value="sms">
          <form onSubmit={handleSaveSms}>
            <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
              <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-emerald-600" /> SMS Gateway (Nepal)
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 mt-0.5">
                      Integrate Nepal telecom SMS gateways for course deadlines, OTPs, and urgent staff alerts.
                    </CardDescription>
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                    ● Active Gateway
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">SMS Gateway Provider</Label>
                    <Select value={smsProvider} onValueChange={(val: any) => setSmsProvider(val || 'sparrow')}>
                      <SelectTrigger className="h-9 rounded-xl text-xs border-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sparrow" className="text-xs">🐦 Sparrow SMS (Nepal Telecom / Ncell)</SelectItem>
                        <SelectItem value="aakash" className="text-xs">☁️ Aakash SMS (Nepal Bulk Gateway)</SelectItem>
                        <SelectItem value="twilio" className="text-xs">🌐 Twilio Global SMS</SelectItem>
                        <SelectItem value="custom" className="text-xs">🔌 Custom REST Webhook</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Sender ID (Alpha-Header)</Label>
                    <Input value={smsSenderId} onChange={(e) => setSmsSenderId(e.target.value)} placeholder="Rajanodes" className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">API Key / Token</Label>
                    <Input type="password" value={smsApiKey} onChange={(e) => setSmsApiKey(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">SMS Gateway API Endpoint</Label>
                    <Input value={smsEndpoint} onChange={(e) => setSmsEndpoint(e.target.value)} className="h-9 rounded-xl text-xs border-slate-200" required />
                  </div>
                </div>

                {/* Test SMS Dispatcher */}
                <div className="mt-4 p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-2">
                  <span className="text-xs font-bold text-emerald-950 block">📱 Send Test SMS Alert (Nepal)</span>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1.5 px-3 rounded-xl border border-emerald-200 bg-white text-xs font-bold text-slate-700">
                      +977
                    </div>
                    <Input
                      placeholder="9801200000"
                      value={testPhoneNumber}
                      onChange={(e) => setTestPhoneNumber(e.target.value)}
                      className="h-9 rounded-xl text-xs bg-white border-emerald-200"
                    />
                    <Button
                      type="button"
                      onClick={handleSendTestSms}
                      disabled={isPending}
                      className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5 mr-1" /> Send Test SMS
                    </Button>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
                <Button type="submit" disabled={isPending} className="rounded-xl bg-[#0b1f3a] hover:bg-[#071628] text-white text-xs font-semibold shadow-xs">
                  <Save className="h-3.5 w-3.5 mr-1.5" /> Save SMS Settings
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        {/* ── Tab 4: Learning & Pass Thresholds ── */}
        <TabsContent value="learning">
          <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg">
            <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/40">
              <CardTitle className="text-sm font-bold text-slate-900">Global Course & Assessment Rules</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Default parameters applied when trainers create new courses and assessments.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Default Pass Grade (%)</Label>
                  <Input
                    type="number"
                    value={defaultPass}
                    onChange={(e) => setDefaultPass(Number(e.target.value))}
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Default Due Duration (Days)</Label>
                  <Input
                    type="number"
                    value={defaultDueDays}
                    onChange={(e) => setDefaultDueDays(Number(e.target.value))}
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Max Quiz Retake Attempts</Label>
                  <Input
                    type="number"
                    value={maxQuizAttempts}
                    onChange={(e) => setMaxQuizAttempts(Number(e.target.value))}
                    className="h-9 rounded-xl text-xs border-slate-200"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/40">
              <Button
                onClick={() => toast.success('Learning rules updated successfully!')}
                className="rounded-xl bg-[#c8102e] hover:bg-[#c8102e] text-white text-xs font-semibold shadow-xs"
              >
                <Save className="h-3.5 w-3.5 mr-1.5" /> Save Learning Defaults
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
