import { prisma } from '../lib/prisma';
import { Role, EmploymentStatus } from '../generated/prisma/enums';
import bcrypt from 'bcryptjs';

async function seedRajanodesDepartments() {
  console.log('📡 Provisioning Rajanodes Technologies (Rajanodes) Departments & Supervisors...');

  let company = await prisma.company.findFirst({
    where: { slug: 'rajanodes' },
  });

  if (!company) {
    company = await prisma.company.findFirst();
  }

  if (!company) {
    console.error('No company found.');
    return;
  }

  // Update company name to Rajanodes Technologies
  await prisma.company.update({
    where: { id: company.id },
    data: {
      name: 'Rajanodes Technologies',
      address: 'Chhyasikot, Bhaisepati / Tinkune, Kathmandu, Nepal',
      timezone: 'Asia/Kathmandu',
    },
  });

  const departmentList = [
    { name: 'FTTH', description: 'Fiber-to-the-Home Optical Distribution, GPON/EPON & Splicing Operations' },
    { name: 'NOC', description: '24/7 Network Operations Center, Core IP Routing, BGP & Core Infrastructure' },
    { name: 'Customer Support', description: 'Customer Experience, Inbound Inquiries, Billing & Subscriber Care' },
    { name: 'QA', description: 'Quality Assurance, Signal Auditing, Software Verification & Testing' },
    { name: 'Onsite', description: 'Field Service Operations, Customer Premise Equipment (CPE) & Dish Installations' },
    { name: 'Vendor Support', description: 'Hardware Vendors, Third-Party Fiber Contractors & Procurement' },
    { name: 'ChatSupport', description: 'Digital Omnichannel Support, Live Chat, WhatsApp & Social CRM' },
    { name: 'Applications Teams', description: 'Internal LMS, CRM, ERP, Middleware & Mobile App Engineering' },
  ];

  const createdDepts: Record<string, any> = {};

  for (const d of departmentList) {
    const dept = await prisma.department.upsert({
      where: {
        companyId_name: {
          companyId: company.id,
          name: d.name,
        },
      },
      update: {
        description: d.description,
      },
      create: {
        companyId: company.id,
        name: d.name,
        description: d.description,
      },
    });
    createdDepts[d.name] = dept;
    console.log(`✓ Department verified: ${dept.name}`);
  }

  // Ensure Rajanodes Categories exist
  const categoriesList = [
    { name: 'FTTH & Optical Networks', slug: 'ftth-optical-networks' },
    { name: 'DTH Satellite & Transmission', slug: 'dth-satellite-transmission' },
    { name: 'Customer Support & CRM', slug: 'customer-support-crm' },
    { name: 'Network Operations & Security', slug: 'network-operations-security' },
    { name: 'Quality Assurance & Standards', slug: 'quality-assurance-standards' },
    { name: 'Safety & Field Protocols', slug: 'safety-field-protocols' },
  ];

  for (const cat of categoriesList) {
    await prisma.courseCategory.upsert({
      where: {
        companyId_slug: {
          companyId: company.id,
          slug: cat.slug,
        },
      },
      update: { name: cat.name },
      create: {
        companyId: company.id,
        name: cat.name,
        slug: cat.slug,
      },
    });
  }
  console.log('✓ Course categories updated for Rajanodes.');

  // Create Supervisor for Customer Support (User 1 example)
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const employeePasswordHash = await bcrypt.hash('Employee123!', 10);

  const csSupervisor = await prisma.user.upsert({
    where: { email: 'supervisor.cs@rajanodes.com' },
    update: {
      role: Role.MANAGER,
      departmentId: createdDepts['Customer Support'].id,
    },
    create: {
      companyId: company.id,
      email: 'supervisor.cs@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Ramesh',
      lastName: 'Adhikari',
      jobTitle: 'Customer Support Supervisor & HOD',
      employeeId: 'DH-CS-HOD',
      role: Role.MANAGER,
      departmentId: createdDepts['Customer Support'].id,
      employmentStatus: EmploymentStatus.ACTIVE,
    },
  });
  console.log(`✓ Customer Support Supervisor created: ${csSupervisor.firstName} ${csSupervisor.lastName} (${csSupervisor.email})`);

  // Seed sample Customer Support staff reporting to Ramesh Adhikari
  const csStaff = [
    { email: 'anita.cs@rajanodes.com', first: 'Anita', last: 'Sharma', title: 'Senior Support Executive', empId: 'DH-CS-101' },
    { email: 'bikash.cs@rajanodes.com', first: 'Bikash', last: 'Thapa', title: 'Billing & Inbound Agent', empId: 'DH-CS-102' },
    { email: 'sunita.cs@rajanodes.com', first: 'Sunita', last: 'Shrestha', title: 'Escalations Specialist', empId: 'DH-CS-103' },
    { email: 'pradeep.cs@rajanodes.com', first: 'Pradeep', last: 'Khadka', title: 'Customer Experience Rep', empId: 'DH-CS-104' },
  ];

  for (const staff of csStaff) {
    await prisma.user.upsert({
      where: { email: staff.email },
      update: {
        managerId: csSupervisor.id,
        departmentId: createdDepts['Customer Support'].id,
      },
      create: {
        companyId: company.id,
        email: staff.email,
        passwordHash: employeePasswordHash,
        firstName: staff.first,
        lastName: staff.last,
        jobTitle: staff.title,
        employeeId: staff.empId,
        role: Role.EMPLOYEE,
        departmentId: createdDepts['Customer Support'].id,
        managerId: csSupervisor.id,
        employmentStatus: EmploymentStatus.ACTIVE,
      },
    });
  }
  console.log('✓ Customer Support staff tagged to Supervisor Ramesh Adhikari.');

  // Create NOC Supervisor
  const nocSupervisor = await prisma.user.upsert({
    where: { email: 'supervisor.noc@rajanodes.com' },
    update: {
      role: Role.MANAGER,
      departmentId: createdDepts['NOC'].id,
    },
    create: {
      companyId: company.id,
      email: 'supervisor.noc@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Dipendra',
      lastName: 'Bhandari',
      jobTitle: 'NOC Operations Manager',
      employeeId: 'DH-NOC-HOD',
      role: Role.MANAGER,
      departmentId: createdDepts['NOC'].id,
      employmentStatus: EmploymentStatus.ACTIVE,
    },
  });

  // Create FTTH Supervisor
  const ftthSupervisor = await prisma.user.upsert({
    where: { email: 'supervisor.ftth@rajanodes.com' },
    update: {
      role: Role.MANAGER,
      departmentId: createdDepts['FTTH'].id,
    },
    create: {
      companyId: company.id,
      email: 'supervisor.ftth@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Kiran',
      lastName: 'Gurung',
      jobTitle: 'FTTH Regional Supervisor',
      employeeId: 'DH-FTTH-HOD',
      role: Role.MANAGER,
      departmentId: createdDepts['FTTH'].id,
      employmentStatus: EmploymentStatus.ACTIVE,
    },
  });

  console.log('🎉 Rajanodes Departments & Supervisor Hierarchy configured successfully!');
}

seedRajanodesDepartments()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
