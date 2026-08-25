'use client';

import React, { useState, useTransition } from 'react';
import {
  Building2,
  Palette,
  Shield,
  GraduationCap,
  ToggleLeft,
  Mail,
  Smartphone,
  Save,
  Loader2,
  Crown,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  saveCompanyProfileAction,
  saveMasterSettingsAction,
} from '@/actions/company.actions';
import type { CompanySettings } from '@/lib/company-settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type CompanyRow = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  address: string | null;
  timezone: string;
};

interface MasterAdminPanelProps {
  company: CompanyRow;
  settings: CompanySettings;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-[#152033]">{label}</Label>
      {children}
      {hint && <p className="text-xs text-[#5b6b7c]">{hint}</p>}
    </div>
  );
}

export function MasterAdminPanel({ company, settings: initial }: MasterAdminPanelProps) {
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(company.name);
  const [slug, setSlug] = useState(company.slug);
  const [address, setAddress] = useState(company.address || '');
  const [timezone, setTimezone] = useState(company.timezone);
  const [logo, setLogo] = useState(company.logo || '');

  const [s, setS] = useState<CompanySettings>(initial);

  const patch = <K extends keyof CompanySettings>(key: K, value: CompanySettings[K]) => {
    setS((prev) => ({ ...prev, [key]: value }));
  };

  const patchFeature = (key: keyof CompanySettings['features'], value: boolean) => {
    setS((prev) => ({
      ...prev,
      features: { ...prev.features, [key]: value },
    }));
  };

  const saveAll = () => {
    startTransition(async () => {
      const profileRes = await saveCompanyProfileAction({
        name,
        slug,
        address: address || null,
        timezone,
        logo: logo || null,
      });
      if (profileRes.error) {
        toast.error(profileRes.error);
        return;
      }

      const settingsRes = await saveMasterSettingsAction(s);
      if (settingsRes.error) {
        toast.error(settingsRes.error);
        return;
      }

      toast.success('Master settings saved. Branding applies on next page load.');
      // Live-preview colors immediately
      document.documentElement.style.setProperty('--primary', s.primaryColor);
      document.documentElement.style.setProperty('--brand', s.primaryColor);
      document.documentElement.style.setProperty('--ink', s.secondaryColor);
      document.documentElement.style.setProperty('--sidebar', s.secondaryColor);
      document.documentElement.style.setProperty('--ring', s.primaryColor);
      document.documentElement.style.setProperty('--success', s.accentColor);
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#c8102e]">
          <Crown className="h-3.5 w-3.5" />
          Master Admin
        </div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#0b1f3a]">
          White-label control panel
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#5b6b7c]">
          Customize this LMS for any client company — name, colors, learning rules, modules, and
          integrations. Use this when you sell or deploy the platform.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#d8dee8] bg-white px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-[#0b1f3a]">{name}</p>
          <p className="text-xs text-[#5b6b7c]">/{slug}</p>
        </div>
        <Button
          onClick={saveAll}
          disabled={isPending}
          className="rounded-md bg-[#c8102e] font-semibold text-white hover:bg-[#a80d26]"
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save all changes
        </Button>
      </div>

      <Tabs defaultValue="brand" className="space-y-6">
        <TabsList className="flex h-auto flex-wrap gap-1 rounded-lg bg-[#e8eef5] p-1">
          {[
            { id: 'brand', label: 'Company', icon: Building2 },
            { id: 'theme', label: 'Theme', icon: Palette },
            { id: 'learning', label: 'Learning rules', icon: GraduationCap },
            { id: 'security', label: 'Security', icon: Shield },
            { id: 'features', label: 'Modules', icon: ToggleLeft },
            { id: 'email', label: 'Email', icon: Mail },
            { id: 'sms', label: 'SMS', icon: Smartphone },
          ].map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="gap-1.5 rounded-md px-3 py-2 text-xs font-semibold data-[state=active]:bg-white"
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="brand" className="space-y-4 rounded-lg border border-[#d8dee8] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal company name" hint="Shown on certificates and invoices">
              <Input value={name} onChange={(e) => setName(e.target.value)} className="h-10" />
            </Field>
            <Field label="URL slug" hint="rajanodes-technologies">
              <Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} className="h-10" />
            </Field>
            <Field label="Short brand name">
              <Input
                value={s.shortName}
                onChange={(e) => patch('shortName', e.target.value)}
                className="h-10"
              />
            </Field>
            <Field label="Product name" hint="e.g. Academy, LMS, Learning Hub">
              <Input
                value={s.productName}
                onChange={(e) => patch('productName', e.target.value)}
                className="h-10"
              />
            </Field>
            <Field label="Tagline">
              <Input
                value={s.tagline}
                onChange={(e) => patch('tagline', e.target.value)}
                className="h-10"
              />
            </Field>
            <Field label="Support email">
              <Input
                type="email"
                value={s.supportEmail}
                onChange={(e) => patch('supportEmail', e.target.value)}
                className="h-10"
              />
            </Field>
            <Field label="Timezone">
              <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} className="h-10" />
            </Field>
            <Field label="Logo URL" hint="Optional public image URL">
              <Input value={logo} onChange={(e) => setLogo(e.target.value)} className="h-10" />
            </Field>
            <Field label="Headquarters address">
              <Input value={address} onChange={(e) => setAddress(e.target.value)} className="h-10" />
            </Field>
          </div>
        </TabsContent>

        <TabsContent value="theme" className="space-y-4 rounded-lg border border-[#d8dee8] bg-white p-5">
          <p className="text-sm text-[#5b6b7c]">
            These colors drive buttons, sidebar, and accents across the app.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Primary (CTA / brand)">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={s.primaryColor}
                  onChange={(e) => patch('primaryColor', e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded border border-[#d8dee8]"
                />
                <Input
                  value={s.primaryColor}
                  onChange={(e) => patch('primaryColor', e.target.value)}
                  className="h-10 font-mono text-sm"
                />
              </div>
            </Field>
            <Field label="Secondary (sidebar / ink)">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={s.secondaryColor}
                  onChange={(e) => patch('secondaryColor', e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded border border-[#d8dee8]"
                />
                <Input
                  value={s.secondaryColor}
                  onChange={(e) => patch('secondaryColor', e.target.value)}
                  className="h-10 font-mono text-sm"
                />
              </div>
            </Field>
            <Field label="Accent (success / progress)">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={s.accentColor}
                  onChange={(e) => patch('accentColor', e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded border border-[#d8dee8]"
                />
                <Input
                  value={s.accentColor}
                  onChange={(e) => patch('accentColor', e.target.value)}
                  className="h-10 font-mono text-sm"
                />
              </div>
            </Field>
          </div>
          <div
            className="flex overflow-hidden rounded-lg border border-[#d8dee8]"
            style={{ background: s.secondaryColor }}
          >
            <div className="flex flex-1 items-center gap-3 px-5 py-6 text-white">
              <span className="font-heading text-lg font-semibold">
                {s.shortName} {s.productName}
              </span>
            </div>
            <div className="flex items-center bg-white px-5">
              <button
                type="button"
                className="rounded-md px-4 py-2 text-sm font-semibold text-white"
                style={{ background: s.primaryColor }}
              >
                Sample CTA
              </button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="learning" className="space-y-4 rounded-lg border border-[#d8dee8] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Default pass percentage">
              <Input
                type="number"
                min={1}
                max={100}
                value={s.defaultPassPercentage}
                onChange={(e) => patch('defaultPassPercentage', Number(e.target.value))}
                className="h-10"
              />
            </Field>
            <Field label="Default due days for new assignments">
              <Input
                type="number"
                min={1}
                max={365}
                value={s.defaultDueInDays}
                onChange={(e) => patch('defaultDueInDays', Number(e.target.value))}
                className="h-10"
              />
            </Field>
            <Field label="Max quiz attempts">
              <Input
                type="number"
                min={1}
                max={20}
                value={s.maxQuizAttempts}
                onChange={(e) => patch('maxQuizAttempts', Number(e.target.value))}
                className="h-10"
              />
            </Field>
            <Field label="Reminder days before due">
              <Input
                type="number"
                min={1}
                max={30}
                value={s.reminderDaysBeforeDue}
                onChange={(e) => patch('reminderDaysBeforeDue', Number(e.target.value))}
                className="h-10"
              />
            </Field>
          </div>
          <label className="flex items-center justify-between rounded-md border border-[#d8dee8] px-4 py-3">
            <span className="text-sm font-medium">Certificates enabled by default on new courses</span>
            <Switch
              checked={s.certificateEnabledByDefault}
              onCheckedChange={(v) => patch('certificateEnabledByDefault', v)}
            />
          </label>
        </TabsContent>

        <TabsContent value="security" className="space-y-4 rounded-lg border border-[#d8dee8] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Minimum password length">
              <Input
                type="number"
                min={6}
                max={64}
                value={s.passwordMinLength}
                onChange={(e) => patch('passwordMinLength', Number(e.target.value))}
                className="h-10"
              />
            </Field>
            <Field label="Session length (days)">
              <Input
                type="number"
                min={1}
                max={90}
                value={s.sessionDays}
                onChange={(e) => patch('sessionDays', Number(e.target.value))}
                className="h-10"
              />
            </Field>
          </div>
          {(
            [
              ['allowSelfEnrollment', 'Allow employees to self-enroll in open courses'],
              ['requireCurrentPasswordToChange', 'Require current password to change password'],
              ['showDemoLogins', 'Show demo login shortcuts on login page'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-md border border-[#d8dee8] px-4 py-3"
            >
              <span className="text-sm font-medium">{label}</span>
              <Switch
                checked={s[key] as boolean}
                onCheckedChange={(v) => patch(key, v)}
              />
            </label>
          ))}
        </TabsContent>

        <TabsContent value="features" className="space-y-3 rounded-lg border border-[#d8dee8] bg-white p-5">
          <p className="mb-2 text-sm text-[#5b6b7c]">
            Turn modules on/off for this deployment. Hidden modules disappear from navigation.
          </p>
          {(
            [
              ['certificates', 'Certificates'],
              ['learningPaths', 'Learning paths'],
              ['automations', 'Automations'],
              ['compliance', 'Compliance hub'],
              ['reports', 'Reports & export'],
              ['auditLogs', 'Audit logs'],
              ['quizzes', 'Quizzes'],
              ['bulkImport', 'Bulk employee CSV import'],
              ['sms', 'SMS gateway'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-md border border-[#d8dee8] px-4 py-3"
            >
              <span className="text-sm font-medium">{label}</span>
              <Switch
                checked={s.features[key]}
                onCheckedChange={(v) => patchFeature(key, v)}
              />
            </label>
          ))}
        </TabsContent>

        <TabsContent value="email" className="space-y-4 rounded-lg border border-[#d8dee8] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From name">
              <Input
                value={s.email.fromName}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, email: { ...prev.email, fromName: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="From email">
              <Input
                value={s.email.fromEmail}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, email: { ...prev.email, fromEmail: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="SMTP host">
              <Input
                value={s.email.smtpHost}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, email: { ...prev.email, smtpHost: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="SMTP port">
              <Input
                value={s.email.smtpPort}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, email: { ...prev.email, smtpPort: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="SMTP user">
              <Input
                value={s.email.smtpUser}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, email: { ...prev.email, smtpUser: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="SMTP password">
              <Input
                type="password"
                value={s.email.smtpPassword}
                onChange={(e) =>
                  setS((prev) => ({
                    ...prev,
                    email: { ...prev.email, smtpPassword: e.target.value },
                  }))
                }
                className="h-10"
              />
            </Field>
          </div>
        </TabsContent>

        <TabsContent value="sms" className="space-y-4 rounded-lg border border-[#d8dee8] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Provider (sparrow / custom / none)">
              <Input
                value={s.sms.provider}
                onChange={(e) =>
                  setS((prev) => ({
                    ...prev,
                    sms: {
                      ...prev.sms,
                      provider: e.target.value as CompanySettings['sms']['provider'],
                    },
                  }))
                }
                className="h-10"
              />
            </Field>
            <Field label="Sender ID">
              <Input
                value={s.sms.senderId}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, sms: { ...prev.sms, senderId: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="API key">
              <Input
                type="password"
                value={s.sms.apiKey}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, sms: { ...prev.sms, apiKey: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
            <Field label="API endpoint">
              <Input
                value={s.sms.endpoint}
                onChange={(e) =>
                  setS((prev) => ({ ...prev, sms: { ...prev.sms, endpoint: e.target.value } }))
                }
                className="h-10"
              />
            </Field>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
