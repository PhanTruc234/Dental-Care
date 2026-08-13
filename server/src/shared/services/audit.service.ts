import { Prisma } from "@/generated/prisma/client.js";
import { prisma } from "../configs/prisma.js";
import { logger } from "../configs/logger.js";
export const AuditAction = {
    REGISTER: "REGISTER",
    LOGIN: "LOGIN",
    LOGIN_FAILED: "LOGIN_FAILED",
    LOGOUT: "LOGOUT",
    LOGOUT_ALL: "LOGOUT_ALL",
    SESSION_REVOKED: "SESSION_REVOKED",
    PASSWORD_CHANGED: "PASSWORD_CHANGED",
    PASSWORD_RESET: "PASSWORD_RESET",
    TOKEN_REUSE_DETECTED: "TOKEN_REUSE_DETECTED",
    USER_ACTIVATED: "USER_ACTIVATED",
    USER_DEACTIVATED: "USER_DEACTIVATED",
    USER_ROLE_CHANGED: "USER_ROLE_CHANGED",
    STAFF_CREATED: "STAFF_CREATED",
    STAFF_UPDATED: "STAFF_UPDATED",
    SERVICE_CREATED: "SERVICE_CREATED",
    SERVICE_UPDATED: "SERVICE_UPDATED",
    MEDICINE_CREATED: "MEDICINE_CREATED",
    MEDICINE_UPDATED: "MEDICINE_UPDATED",
    PATIENT_CREATED: "PATIENT_CREATED",
    PATIENT_UPDATED: "PATIENT_UPDATED",
    PATIENT_DELETED: "PATIENT_DELETED",
    PATIENT_RESTORED: "PATIENT_RESTORED",
    SCHEDULE_CREATED: "SCHEDULE_CREATED",
    SCHEDULE_UPDATED: "SCHEDULE_UPDATED",
    SCHEDULE_DELETED: "SCHEDULE_DELETED",
    SCHEDULE_BULK_CREATED: "SCHEDULE_BULK_CREATED",
    SCHEDULE_COPIED: "SCHEDULE_COPIED",
    APPOINTMENT_CREATED: "APPOINTMENT_CREATED",
    APPOINTMENT_CONFIRMED: "APPOINTMENT_CONFIRMED",
    APPOINTMENT_CHECKED_IN: "APPOINTMENT_CHECKED_IN",
    APPOINTMENT_COMPLETED: "APPOINTMENT_COMPLETED",
    APPOINTMENT_CANCELLED: "APPOINTMENT_CANCELLED",
    APPOINTMENT_NO_SHOW: "APPOINTMENT_NO_SHOW",
    APPOINTMENT_RESCHEDULED: "APPOINTMENT_RESCHEDULED",
    STOCK_IMPORTED: "STOCK_IMPORTED",
    STOCK_EXPORTED: "STOCK_EXPORTED",
    STOCK_ADJUSTED: "STOCK_ADJUSTED",
    TREATMENT_CREATED: "TREATMENT_CREATED",
    TREATMENT_FINALIZED: "TREATMENT_FINALIZED",
    TREATMENT_VOIDED: "TREATMENT_VOIDED",
    ALLERGY_OVERRIDDEN: "ALLERGY_OVERRIDDEN",
    ATTACHMENT_UPLOADED: "ATTACHMENT_UPLOADED",
    INVOICE_CREATED: "INVOICE_CREATED",
    INVOICE_CANCELLED: "INVOICE_CANCELLED",
    PAYMENT_RECORDED: "PAYMENT_RECORDED",
    PAYMENT_LINK_CREATED: "PAYMENT_LINK_CREATED",
    INVOICE_PAID: "INVOICE_PAID",
    ATTENDANCE_CHECKED_IN: "ATTENDANCE_CHECKED_IN",
    ATTENDANCE_CHECKED_OUT: "ATTENDANCE_CHECKED_OUT",
    SALARY_SET: "SALARY_SET",
    PAYROLL_GENERATED: "PAYROLL_GENERATED",
    PAYROLL_UPDATED: "PAYROLL_UPDATED",
    PAYROLL_CONFIRMED: "PAYROLL_CONFIRMED",
    PAYROLL_PAID: "PAYROLL_PAID",
    PAYROLL_CANCELLED: "PAYROLL_CANCELLED",
} as const;

export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];

type AuditInput = {
    action: AuditAction;
    entity: string;
    entityId?: string | null;
    userId?: string | null;
    oldValue?: Prisma.InputJsonValue;
    newValue?: Prisma.InputJsonValue;
    context?: { ip?: string | null; userAgent?: string | null };
};
export const writeAudit = async ({
    action,
    entity,
    entityId,
    userId,
    oldValue,
    newValue,
    context,
}: AuditInput) => {
    try {
        await prisma.auditLog.create({
            data: {
                action,
                entity,
                entityId: entityId ?? null,
                userId: userId ?? null,
                oldValue,
                newValue,
                ip: context?.ip ?? null,
                userAgent: context?.userAgent ?? null,
            },
        });
    } catch (err) {
        logger.error({ err, action, entity, entityId }, "Ghi audit log thất bại");
    }
};
