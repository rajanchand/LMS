import { prisma } from '../lib/prisma';

async function seedSubdepartments() {
  console.log('🌳 Provisioning Nested Subdepartments (Teams) for Rajanodes...');

  const company = await prisma.company.findFirst();
  if (!company) return;

  const subdeptMap: Record<string, string[]> = {
    'Customer Support': ['Chat Support', 'Vendor Support', 'L1 Inbound Support', 'L2 Technical Escalations'],
    'Onsite': ['Onsite Support', 'Field Installations Teams', 'CPE Maintenance'],
    'FTTH': ['Fiber Splicing & Optical Lines', 'GPON & OLT Engineering'],
    'NOC': ['Core IP Routing & BGP', 'Satellite Uplink & Transmission'],
    'Applications Teams': ['LMS & Internal Systems', 'Mobile App & Middleware'],
  };

  // Ensure Billing Team department exists as well
  let billingDept = await prisma.department.findFirst({
    where: { companyId: company.id, name: 'Billing & Activations' },
  });

  if (!billingDept) {
    billingDept = await prisma.department.create({
      data: {
        companyId: company.id,
        name: 'Billing & Activations',
        description: 'Subscriber invoicing, package activations, and payment gateways',
      },
    });
  }

  subdeptMap['Billing & Activations'] = ['Activations Teams', 'Invoicing & Revenue Recovery'];

  for (const [deptName, subdepts] of Object.entries(subdeptMap)) {
    const dept = await prisma.department.findFirst({
      where: { companyId: company.id, name: deptName },
    });

    if (dept) {
      for (const sub of subdepts) {
        await prisma.team.upsert({
          where: {
            departmentId_name: {
              departmentId: dept.id,
              name: sub,
            },
          },
          update: {},
          create: {
            departmentId: dept.id,
            name: sub,
          },
        });
        console.log(`  ✓ Subdepartment "${sub}" created under ${deptName}`);
      }
    }
  }

  console.log('🎉 All Rajanodes nested subdepartments successfully configured!');
}

seedSubdepartments()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
