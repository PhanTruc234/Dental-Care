import { AppointmentStatus } from "@/generated/prisma/enums.js";
import { logger } from "../configs/logger.js";
import { prisma } from "../configs/prisma.js";
import type { AppointmentEmailInfo } from "../types/email.types.js";
import {
    sendAppointmentConfirmedEmail,
    sendAppointmentPendingEmail,
    sendAppointmentReminderEmail,
} from "./email.service.js";

type AppointmentEmailKind = "PENDING" | "CONFIRMED" | "REMINDER";

const notificationSelect = {
    appointmentId: true,
    status: true,
    bookerEmail: true,
    bookerName: true,
    scheduledAt: true,
    duration: true,
    patient: {
        select: {
            fullName: true,
            user: { select: { email: true } },
        },
    },
    dentist: { select: { fullName: true } },
    service: { select: { name: true } },
} as const;

const expectedStatus: Record<AppointmentEmailKind, AppointmentStatus> = {
    PENDING: AppointmentStatus.PENDING,
    CONFIRMED: AppointmentStatus.CONFIRMED,
    REMINDER: AppointmentStatus.CONFIRMED,
};

export const notifyAppointmentByEmail = async (
    appointmentId: string,
    kind: AppointmentEmailKind,
): Promise<boolean> => {
    try {
        const appointment = await prisma.appointment.findUnique({
            where: { appointmentId },
            select: notificationSelect,
        });
        if (!appointment || appointment.status !== expectedStatus[kind])
            return false;

        const email =
            appointment.bookerEmail ?? appointment.patient.user?.email;
        if (!email) {
            logger.warn(
                { appointmentId, kind },
                "Lịch hẹn không có email để gửi thông báo",
            );
            return false;
        }

        const info: AppointmentEmailInfo = {
            appointmentId: appointment.appointmentId,
            recipientName:
                appointment.bookerName ?? appointment.patient.fullName,
            patientName: appointment.patient.fullName,
            dentistName: appointment.dentist.fullName,
            serviceName: appointment.service?.name ?? "Chưa chọn dịch vụ",
            scheduledAt: appointment.scheduledAt,
            duration: appointment.duration,
        };

        if (kind === "PENDING") return await sendAppointmentPendingEmail(email, info);
        if (kind === "CONFIRMED")
            return await sendAppointmentConfirmedEmail(email, info);
        return await sendAppointmentReminderEmail(email, info);
    } catch (error) {
        logger.error(
            { err: error, appointmentId, kind },
            "Không gửi được email lịch hẹn",
        );
        return false;
    }
};

