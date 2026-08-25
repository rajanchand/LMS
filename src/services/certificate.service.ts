import { prisma } from '@/lib/prisma';
import { TriggerType, NotificationType } from '@/generated/prisma/enums';
import { NotificationService } from './notification.service';
import { AutomationService } from './automation.service';

export class CertificateService {
  static generateCertificateNumber(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    return `CERT-${year}-${random}`;
  }

  static async generateCertificate(data: {
    userId: string;
    courseId: string;
    companyId: string;
    expiresInDays?: number | null;
  }) {
    // Check if certificate already exists
    const existing = await prisma.certificate.findFirst({
      where: {
        userId: data.userId,
        courseId: data.courseId,
        revokedAt: null,
      },
    });

    if (existing) return existing;

    let expiresAt: Date | null = null;
    if (data.expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + data.expiresInDays);
    }

    const certificate = await prisma.certificate.create({
      data: {
        userId: data.userId,
        courseId: data.courseId,
        companyId: data.companyId,
        certificateNumber: this.generateCertificateNumber(),
        expiresAt,
      },
      include: {
        user: true,
        course: true,
        company: true,
      },
    });

    // Send notification
    await NotificationService.send({
      userId: data.userId,
      companyId: data.companyId,
      type: NotificationType.CERTIFICATE_ISSUED,
      title: 'Certificate Issued! 🎓',
      message: `Congratulations! You have been awarded a certificate for completing "${certificate.course.title}".`,
      metadata: { certificateId: certificate.id, courseId: data.courseId },
    });

    // Trigger automation event
    await AutomationService.evaluateAndRun({
      companyId: data.companyId,
      triggerType: TriggerType.CERTIFICATE_ISSUED,
      userId: data.userId,
      context: {
        courseId: data.courseId,
        courseName: certificate.course.title,
        certificateNumber: certificate.certificateNumber,
      },
    });

    return certificate;
  }

  static async getCertificateById(id: string) {
    return prisma.certificate.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            jobTitle: true,
            department: true,
          },
        },
        course: {
          include: {
            instructor: {
              select: { firstName: true, lastName: true, jobTitle: true },
            },
          },
        },
        company: true,
      },
    });
  }

  static async verifyCertificate(verificationCodeOrNumber: string) {
    return prisma.certificate.findFirst({
      where: {
        OR: [
          { verificationCode: verificationCodeOrNumber },
          { certificateNumber: verificationCodeOrNumber },
          { id: verificationCodeOrNumber },
        ],
      },
      include: {
        user: {
          select: { firstName: true, lastName: true, jobTitle: true },
        },
        course: true,
        company: {
          select: { name: true, logo: true },
        },
      },
    });
  }

  static async getUserCertificates(userId: string) {
    return prisma.certificate.findMany({
      where: { userId, revokedAt: null },
      include: {
        course: true,
        company: true,
      },
      orderBy: { issuedAt: 'desc' },
    });
  }

  static async getCompanyCertificates(companyId: string) {
    return prisma.certificate.findMany({
      where: { companyId },
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true, department: true },
        },
        course: true,
      },
      orderBy: { issuedAt: 'desc' },
    });
  }
}
