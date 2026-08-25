import { prisma } from '../src/lib/prisma';
import {
  Role,
  EmploymentStatus,
  CourseStatus,
  Difficulty,
  LessonType,
  QuestionType,
  TriggerType,
  ActionType,
  LogicGate,
  EnrollmentStatus,
  NotificationType,
} from '../src/generated/prisma/enums';
import bcrypt from 'bcryptjs';


async function main() {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.ALLOW_PRODUCTION_SEED !== 'true'
  ) {
    throw new Error(
      'Refusing to seed in production. Set ALLOW_PRODUCTION_SEED=true to override.',
    );
  }

  console.log('🌱 Starting comprehensive database seed for Rajanodes LMS...');

  // Clear existing data in reverse dependency order
  await prisma.auditLog.deleteMany();
  await prisma.automationRun.deleteMany();
  await prisma.automationAction.deleteMany();
  await prisma.automationCondition.deleteMany();
  await prisma.automation.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.quizAttemptAnswer.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.answerOption.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.courseModule.deleteMany();
  await prisma.courseEnrollment.deleteMany();
  await prisma.learningPathCourse.deleteMany();
  await prisma.learningPathEnrollment.deleteMany();
  await prisma.learningPath.deleteMany();
  await prisma.course.deleteMany();
  await prisma.courseCategory.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();
  await prisma.department.deleteMany();
  await prisma.location.deleteMany();
  await prisma.company.deleteMany();

  // 1. Create Company
  const company = await prisma.company.create({
    data: {
      name: 'Rajanodes Technologies',
      slug: 'rajanodes',
      timezone: 'Europe/London',
      address: '100 Innovation Way, Tech City, London, EC1V 2NX',
    },
  });
  console.log(`✓ Company created: ${company.name}`);

  // 2. Create Locations
  const locLondon = await prisma.location.create({
    data: { companyId: company.id, name: 'London HQ', address: '100 Innovation Way, London' },
  });
  const locGlasgow = await prisma.location.create({
    data: { companyId: company.id, name: 'Glasgow Office', address: '45 St Vincent Street, Glasgow' },
  });
  const locManchester = await prisma.location.create({
    data: { companyId: company.id, name: 'Manchester Hub', address: '12 Oxford Road, Manchester' },
  });
  console.log('✓ Locations created: London HQ, Glasgow Office, Manchester Hub');

  // 3. Create Departments & Teams
  const deptIT = await prisma.department.create({
    data: { companyId: company.id, name: 'IT', description: 'Software engineering, infrastructure and cloud platforms' },
  });
  const deptHR = await prisma.department.create({
    data: { companyId: company.id, name: 'HR', description: 'People operations, talent acquisition and employee relations' },
  });
  const deptOps = await prisma.department.create({
    data: { companyId: company.id, name: 'Operations', description: 'Business operations, logistics and facilities' },
  });
  const deptCS = await prisma.department.create({
    data: { companyId: company.id, name: 'Customer Service', description: 'Customer support, success and client engagement' },
  });
  const deptFinance = await prisma.department.create({
    data: { companyId: company.id, name: 'Finance', description: 'Accounting, payroll, auditing and financial governance' },
  });
  console.log('✓ Departments created: IT, HR, Operations, Customer Service, Finance');

  // 4. Create Users
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const employeePasswordHash = await bcrypt.hash('Employee123!', 10);

  // Super Admin
  const superAdmin = await prisma.user.create({
    data: {
      companyId: company.id,
      email: 'alex@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Alex',
      lastName: 'Thompson',
      jobTitle: 'VP of Technology & Learning',
      employeeId: 'EMP-001',
      role: Role.SUPER_ADMIN,
      departmentId: deptIT.id,
      locationId: locLondon.id,
    },
  });

  // HR Admin
  const hrAdmin = await prisma.user.create({
    data: {
      companyId: company.id,
      email: 'sarah@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Sarah',
      lastName: 'Mitchell',
      jobTitle: 'Head of Human Resources',
      employeeId: 'EMP-002',
      role: Role.COMPANY_ADMIN,
      departmentId: deptHR.id,
      locationId: locLondon.id,
    },
  });

  // Managers
  const mgrIT = await prisma.user.create({
    data: {
      companyId: company.id,
      email: 'james@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'James',
      lastName: 'Wilson',
      jobTitle: 'Engineering Manager',
      employeeId: 'EMP-003',
      role: Role.MANAGER,
      departmentId: deptIT.id,
      locationId: locLondon.id,
    },
  });

  const mgrOps = await prisma.user.create({
    data: {
      companyId: company.id,
      email: 'emily@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Emily',
      lastName: 'Chen',
      jobTitle: 'Operations Director',
      employeeId: 'EMP-004',
      role: Role.MANAGER,
      departmentId: deptOps.id,
      locationId: locGlasgow.id,
    },
  });

  // Trainer
  const trainer = await prisma.user.create({
    data: {
      companyId: company.id,
      email: 'robert@rajanodes.com',
      passwordHash: adminPasswordHash,
      firstName: 'Dr. Robert',
      lastName: 'Blake',
      jobTitle: 'Lead Corporate Trainer',
      employeeId: 'EMP-005',
      role: Role.TRAINER,
      departmentId: deptHR.id,
      locationId: locLondon.id,
    },
  });

  // 10 Employees
  const employeeData = [
    { email: 'michael@rajanodes.com', first: 'Michael', last: 'Brown', title: 'Senior Software Engineer', id: 'EMP-101', deptId: deptIT.id, mgrId: mgrIT.id, locId: locLondon.id },
    { email: 'jessica@rajanodes.com', first: 'Jessica', last: 'Taylor', title: 'Cyber Security Analyst', id: 'EMP-102', deptId: deptIT.id, mgrId: mgrIT.id, locId: locLondon.id },
    { email: 'david@rajanodes.com', first: 'David', last: 'Lee', title: 'DevOps & Cloud Engineer', id: 'EMP-103', deptId: deptIT.id, mgrId: mgrIT.id, locId: locGlasgow.id },
    { email: 'priya@rajanodes.com', first: 'Priya', last: 'Patel', title: 'HR & Culture Specialist', id: 'EMP-104', deptId: deptHR.id, mgrId: hrAdmin.id, locId: locLondon.id },
    { email: 'chris@rajanodes.com', first: 'Chris', last: 'Anderson', title: 'Logistics Operations Lead', id: 'EMP-105', deptId: deptOps.id, mgrId: mgrOps.id, locId: locManchester.id },
    { email: 'sophia@rajanodes.com', first: 'Sophia', last: 'Garcia', title: 'Customer Success Manager', id: 'EMP-106', deptId: deptCS.id, mgrId: mgrOps.id, locId: locLondon.id },
    { email: 'daniel@rajanodes.com', first: 'Daniel', last: 'Wright', title: 'Senior Financial Analyst', id: 'EMP-107', deptId: deptFinance.id, mgrId: hrAdmin.id, locId: locLondon.id },
    { email: 'olivia@rajanodes.com', first: 'Olivia', last: 'Martinez', title: 'Customer Support Lead', id: 'EMP-108', deptId: deptCS.id, mgrId: mgrOps.id, locId: locGlasgow.id },
    { email: 'liam@rajanodes.com', first: 'Liam', last: 'Johnson', title: 'IT Systems Administrator', id: 'EMP-109', deptId: deptIT.id, mgrId: mgrIT.id, locId: locManchester.id },
    { email: 'emma@rajanodes.com', first: 'Emma', last: 'White', title: 'QA Automation Engineer', id: 'EMP-110', deptId: deptIT.id, mgrId: mgrIT.id, locId: locLondon.id },
  ];

  const createdEmployees = [];
  for (const emp of employeeData) {
    const u = await prisma.user.create({
      data: {
        companyId: company.id,
        email: emp.email,
        passwordHash: employeePasswordHash,
        firstName: emp.first,
        lastName: emp.last,
        jobTitle: emp.title,
        employeeId: emp.id,
        role: Role.EMPLOYEE,
        departmentId: emp.deptId,
        managerId: emp.mgrId,
        locationId: emp.locId,
        employmentStatus: EmploymentStatus.ACTIVE,
      },
    });
    createdEmployees.push(u);
  }
  console.log(`✓ 15 total users created with secure bcrypt credentials`);

  // 5. Create Course Categories
  const catInduction = await prisma.courseCategory.create({
    data: { companyId: company.id, name: 'Onboarding & Culture', slug: 'onboarding-culture' },
  });
  const catSecurity = await prisma.courseCategory.create({
    data: { companyId: company.id, name: 'Security & Compliance', slug: 'security-compliance' },
  });
  const catOperations = await prisma.courseCategory.create({
    data: { companyId: company.id, name: 'Workplace Safety', slug: 'workplace-safety' },
  });
  const catSkills = await prisma.courseCategory.create({
    data: { companyId: company.id, name: 'Professional Skills', slug: 'professional-skills' },
  });

  // 6. Create Course 1: Company Induction & Culture
  const courseInduction = await prisma.course.create({
    data: {
      companyId: company.id,
      title: 'Company Induction & Culture',
      description: 'Comprehensive introduction to Rajanodes mission, values, workplace conduct, and employee standards.',
      categoryId: catInduction.id,
      instructorId: trainer.id,
      estimatedDuration: 45,
      difficulty: Difficulty.BEGINNER,
      mandatory: true,
      certificateEnabled: true,
      passPercentage: 70,
      dueInDays: 14,
      status: CourseStatus.ACTIVE,
    },
  });

  const m1Induction = await prisma.courseModule.create({
    data: { courseId: courseInduction.id, title: 'Welcome to Rajanodes', order: 0 },
  });
  const l1 = await prisma.lesson.create({
    data: {
      moduleId: m1Induction.id,
      title: 'Our Mission, Vision & Core Values',
      type: LessonType.TEXT,
      duration: 10,
      order: 0,
      content: { text: 'Rajanodes is dedicated to engineering reliable, secure, and innovative cloud software solutions.' },
    },
  });
  const l2 = await prisma.lesson.create({
    data: {
      moduleId: m1Induction.id,
      title: 'Executive Welcome Video',
      type: LessonType.VIDEO,
      duration: 15,
      order: 1,
    },
  });

  const m2Induction = await prisma.courseModule.create({
    data: { courseId: courseInduction.id, title: 'Workplace Conduct & Standards', order: 1 },
  });
  const l3 = await prisma.lesson.create({
    data: {
      moduleId: m2Induction.id,
      title: 'Diversity, Inclusion & Respect at Work',
      type: LessonType.TEXT,
      duration: 15,
      order: 0,
    },
  });

  // Quiz for Induction
  const quizInduction = await prisma.quiz.create({
    data: {
      courseId: courseInduction.id,
      title: 'Company Induction Knowledge Check',
      passPercentage: 70,
      timeLimit: 15,
      maxAttempts: 3,
    },
  });

  const q1 = await prisma.question.create({
    data: {
      quizId: quizInduction.id,
      text: 'What is Rajanodes’s primary commitment to clients and stakeholders?',
      type: QuestionType.SINGLE_CHOICE,
      points: 1,
      order: 0,
      options: {
        create: [
          { text: 'Engineering reliable, secure, and innovative cloud solutions', isCorrect: true, order: 0 },
          { text: 'Cutting corners on compliance audits', isCorrect: false, order: 1 },
          { text: 'Limiting cross-departmental collaboration', isCorrect: false, order: 2 },
        ],
      },
    },
  });

  const q2 = await prisma.question.create({
    data: {
      quizId: quizInduction.id,
      text: 'Where should workplace safety incidents or ethical concerns be reported?',
      type: QuestionType.SINGLE_CHOICE,
      points: 1,
      order: 1,
      options: {
        create: [
          { text: 'Directly to your Manager or HR People team', isCorrect: true, order: 0 },
          { text: 'Ignored until annual review', isCorrect: false, order: 1 },
          { text: 'Posted anonymously on public social media', isCorrect: false, order: 2 },
        ],
      },
    },
  });

  // 7. Create Course 2: Cyber Security Awareness & Protocols
  const courseSecurity = await prisma.course.create({
    data: {
      companyId: company.id,
      title: 'Cyber Security Awareness & Protocols',
      description: 'Mandatory annual information security training covering phishing defense, password hygiene, and data protection.',
      categoryId: catSecurity.id,
      instructorId: trainer.id,
      estimatedDuration: 60,
      difficulty: Difficulty.INTERMEDIATE,
      mandatory: true,
      certificateEnabled: true,
      passPercentage: 80,
      dueInDays: 14,
      status: CourseStatus.ACTIVE,
    },
  });

  const m1Sec = await prisma.courseModule.create({
    data: { courseId: courseSecurity.id, title: 'Authentication & Credential Defense', order: 0 },
  });
  await prisma.lesson.create({
    data: {
      moduleId: m1Sec.id,
      title: 'Multi-Factor Authentication & Password Hygiene',
      type: LessonType.VIDEO,
      duration: 20,
      order: 0,
    },
  });
  await prisma.lesson.create({
    data: {
      moduleId: m1Sec.id,
      title: 'Phishing Recognition & Social Engineering',
      type: LessonType.TEXT,
      duration: 20,
      order: 1,
      content: { text: 'Always inspect the sender address, verify unusual urgency, and never input corporate credentials on unfamiliar links.' },
    },
  });

  const quizSec = await prisma.quiz.create({
    data: {
      courseId: courseSecurity.id,
      title: 'Cyber Security Certification Assessment',
      passPercentage: 80,
      timeLimit: 20,
      maxAttempts: 3,
    },
  });

  await prisma.question.create({
    data: {
      quizId: quizSec.id,
      text: 'Which of the following is a primary indicator of a potential phishing attempt?',
      type: QuestionType.SINGLE_CHOICE,
      points: 1,
      order: 0,
      options: {
        create: [
          { text: 'Mismatched sender domain and high urgency to click an external link', isCorrect: true, order: 0 },
          { text: 'Standard meeting invite from your direct manager', isCorrect: false, order: 1 },
          { text: 'Official calendar reminder from Rajanodes internal email', isCorrect: false, order: 2 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      quizId: quizSec.id,
      text: 'Should you share your two-factor authentication (2FA) verification code with IT support over chat?',
      type: QuestionType.SINGLE_CHOICE,
      points: 1,
      order: 1,
      options: {
        create: [
          { text: 'No, 2FA codes are confidential and never requested by legitimate IT staff', isCorrect: true, order: 0 },
          { text: 'Yes, whenever requested by any internal employee', isCorrect: false, order: 1 },
        ],
      },
    },
  });

  // 8. Create Course 3: Health & Safety in the Workplace
  const courseHealth = await prisma.course.create({
    data: {
      companyId: company.id,
      title: 'Health & Safety in the Workplace',
      description: 'Workplace safety compliance, ergonomic setup, fire evacuation routes, and emergency response.',
      categoryId: catOperations.id,
      instructorId: trainer.id,
      estimatedDuration: 30,
      difficulty: Difficulty.BEGINNER,
      mandatory: true,
      certificateEnabled: true,
      passPercentage: 70,
      dueInDays: 30,
      status: CourseStatus.ACTIVE,
    },
  });

  const m1Health = await prisma.courseModule.create({
    data: { courseId: courseHealth.id, title: 'Emergency Preparedness', order: 0 },
  });
  await prisma.lesson.create({
    data: {
      moduleId: m1Health.id,
      title: 'Fire Evacuation Routes & Assembly Points',
      type: LessonType.TEXT,
      duration: 15,
      order: 0,
    },
  });

  // 9. Create Course 4: GDPR & Data Protection Essentials
  const courseGDPR = await prisma.course.create({
    data: {
      companyId: company.id,
      title: 'GDPR & Data Protection Essentials',
      description: 'Understanding UK & EU GDPR requirements, personally identifiable information (PII) safeguards, and breach reporting.',
      categoryId: catSecurity.id,
      instructorId: trainer.id,
      estimatedDuration: 40,
      difficulty: Difficulty.INTERMEDIATE,
      mandatory: true,
      certificateEnabled: true,
      passPercentage: 75,
      dueInDays: 21,
      status: CourseStatus.ACTIVE,
    },
  });

  // 10. Create Course 5: Customer Service Excellence
  const courseCS = await prisma.course.create({
    data: {
      companyId: company.id,
      title: 'Customer Service Excellence & Communication',
      description: 'Proven strategies for high-empathy customer communication, SLA management, and conflict de-escalation.',
      categoryId: catSkills.id,
      instructorId: trainer.id,
      estimatedDuration: 35,
      difficulty: Difficulty.BEGINNER,
      mandatory: false,
      certificateEnabled: true,
      passPercentage: 70,
      dueInDays: 30,
      status: CourseStatus.ACTIVE,
    },
  });
  console.log('✓ 5 enterprise courses & modules created');

  // 11. Create Learning Paths
  const lpOnboarding = await prisma.learningPath.create({
    data: {
      companyId: company.id,
      title: 'New Employee Onboarding Program',
      description: 'Structured comprehensive onboarding curriculum covering company culture, health & safety, and cyber security.',
      courses: {
        create: [
          { courseId: courseInduction.id, order: 0, required: true },
          { courseId: courseHealth.id, order: 1, required: true },
          { courseId: courseSecurity.id, order: 2, required: true },
        ],
      },
    },
  });

  const lpIT = await prisma.learningPath.create({
    data: {
      companyId: company.id,
      title: 'IT Department Induction',
      description: 'Required technical compliance track for engineers, sysadmins and cloud specialists.',
      courses: {
        create: [
          { courseId: courseSecurity.id, order: 0, required: true },
          { courseId: courseGDPR.id, order: 1, required: true },
        ],
      },
    },
  });
  console.log('✓ 2 structured Learning Paths created');

  // 12. Create Automations
  await prisma.automation.create({
    data: {
      companyId: company.id,
      name: 'New Hire IT Department Induction',
      description: 'Automatically assigns Cyber Security & GDPR training when a new employee joins the IT department.',
      triggerType: TriggerType.EMPLOYEE_CREATED,
      enabled: true,
      conditions: {
        create: [
          { field: 'department', operator: 'equals', value: 'IT', logicGate: LogicGate.AND, order: 0 },
        ],
      },
      actions: {
        create: [
          { actionType: ActionType.ASSIGN_COURSE, config: { courseId: courseSecurity.id, dueInDays: 14 }, order: 0 },
          { actionType: ActionType.SEND_NOTIFICATION, config: { title: 'IT Security Training Assigned', message: 'You have been enrolled in Cyber Security training.' }, order: 1 },
        ],
      },
    },
  });

  await prisma.automation.create({
    data: {
      companyId: company.id,
      name: 'General Company Induction Rule',
      description: 'Enrolls all active incoming staff into the Company Induction curriculum.',
      triggerType: TriggerType.EMPLOYEE_CREATED,
      enabled: true,
      conditions: {
        create: [
          { field: 'employmentStatus', operator: 'equals', value: 'ACTIVE', logicGate: LogicGate.AND, order: 0 },
        ],
      },
      actions: {
        create: [
          { actionType: ActionType.ASSIGN_COURSE, config: { courseId: courseInduction.id, dueInDays: 14 }, order: 0 },
        ],
      },
    },
  });

  await prisma.automation.create({
    data: {
      companyId: company.id,
      name: 'Overdue Compliance Escalation',
      description: 'Notifies line manager when a direct report has overdue mandatory compliance coursework.',
      triggerType: TriggerType.COURSE_OVERDUE,
      enabled: true,
      conditions: {
        create: [],
      },
      actions: {
        create: [
          { actionType: ActionType.NOTIFY_MANAGER, config: { message: 'has overdue mandatory training requiring review.' }, order: 0 },
        ],
      },
    },
  });
  console.log('✓ 3 visual automation workflows created');

  // 13. Assign initial training enrollments to seed employees
  const now = new Date();
  const pastDueDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago (overdue)
  const futureDueDate = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000); // in 10 days

  // Michael Brown (completed induction, in progress security)
  await prisma.courseEnrollment.create({
    data: {
      userId: createdEmployees[0].id,
      courseId: courseInduction.id,
      status: EnrollmentStatus.COMPLETED,
      progress: 100,
      assignedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      completedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
    },
  });

  // Award Certificate to Michael
  await prisma.certificate.create({
    data: {
      userId: createdEmployees[0].id,
      courseId: courseInduction.id,
      companyId: company.id,
      certificateNumber: 'CERT-2026-849201',
      verificationCode: 'rajanodes-cert-849201',
      issuedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.courseEnrollment.create({
    data: {
      userId: createdEmployees[0].id,
      courseId: courseSecurity.id,
      status: EnrollmentStatus.IN_PROGRESS,
      progress: 50,
      assignedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      dueDate: futureDueDate,
    },
  });

  // Assign to all other employees
  for (let i = 1; i < createdEmployees.length; i++) {
    const emp = createdEmployees[i];
    const isOverdue = i === 4; // Chris Anderson has overdue course for demo

    await prisma.courseEnrollment.create({
      data: {
        userId: emp.id,
        courseId: courseInduction.id,
        status: isOverdue ? EnrollmentStatus.IN_PROGRESS : EnrollmentStatus.NOT_STARTED,
        progress: isOverdue ? 25 : 0,
        assignedAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        dueDate: isOverdue ? pastDueDate : futureDueDate,
      },
    });

    await prisma.courseEnrollment.create({
      data: {
        userId: emp.id,
        courseId: courseSecurity.id,
        status: EnrollmentStatus.NOT_STARTED,
        progress: 0,
        assignedAt: now,
        dueDate: futureDueDate,
      },
    });
  }

  // Add initial notifications
  await prisma.notification.create({
    data: {
      userId: createdEmployees[0].id,
      companyId: company.id,
      type: NotificationType.WELCOME,
      title: 'Welcome to Rajanodes LMS!',
      message: 'Your corporate learning account has been activated. Explore your assigned training.',
      read: true,
    },
  });

  await prisma.notification.create({
    data: {
      userId: createdEmployees[0].id,
      companyId: company.id,
      type: NotificationType.CERTIFICATE_ISSUED,
      title: 'Certificate Awarded! 🎓',
      message: 'You have earned a certificate for completing "Company Induction & Culture".',
      read: false,
    },
  });

  console.log('✅ Seed completed successfully with realistic Rajanodes enterprise data!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
