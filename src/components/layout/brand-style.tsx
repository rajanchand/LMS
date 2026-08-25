import { auth } from '@/lib/auth';
import { CompanyService } from '@/services/company.service';
import { DEFAULT_COMPANY_SETTINGS } from '@/lib/company-settings';

/**
 * Injects company brand CSS variables for the current tenant.
 * Falls back to defaults when unauthenticated (e.g. login page uses env defaults).
 */
export async function BrandStyle() {
  let settings = DEFAULT_COMPANY_SETTINGS;

  try {
    const session = await auth();
    if (session?.user?.companyId) {
      settings = await CompanyService.getSettings(session.user.companyId);
    }
  } catch {
    // ignore — use defaults
  }

  const css = `
:root {
  --primary: ${settings.primaryColor};
  --brand: ${settings.primaryColor};
  --ink: ${settings.secondaryColor};
  --sidebar: ${settings.secondaryColor};
  --sidebar-primary: ${settings.primaryColor};
  --ring: ${settings.primaryColor};
  --success: ${settings.accentColor};
  --chart-1: ${settings.primaryColor};
  --chart-2: ${settings.secondaryColor};
  --chart-3: ${settings.accentColor};
}
`.trim();

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
