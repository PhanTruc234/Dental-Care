import crypto from "node:crypto";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Prisma } from "../../generated/prisma/client.js";
import { AttendanceStatus } from "../../generated/prisma/enums.js";
import { env } from "../../shared/configs/dotenv.js";
import { prisma } from "../../shared/configs/prisma.js";
import {
    AuditAction,
    writeAudit,
} from "../../shared/services/audit.service.js";
import {
    BadRequestError,
    ForbiddenError,
    NotFoundError,
} from "../../shared/utils/AppError.js";
import { paginate, skipTake } from "../../shared/utils/paginate.js";
import type { RequestContext } from "../../shared/utils/request-context.js";
import { toWorkDate } from "../schedule/schedule.config.js";
import type {
    CheckAttendanceBody,
    ListAttendanceQuery,
    MyAttendanceQuery,
} from "./attendance.schema.js";

const QR_PURPOSE = "ATTENDANCE_CHECK";
const QR_AUDIENCE = "dentalcare-attendance";
const QR_ISSUER = "dentalcare-api";
const CLINIC_TIME_ZONE = "Asia/Ho_Chi_Minh";

type AttendanceQrPayload = JwtPayload & {
    purpose: typeof QR_PURPOSE;
    jti: string;
    issuedBy: string;
};

const attendanceSelect = {
    attendanceId: true,
    staffId: true,
    scheduleId: true,
    checkIn: true,
    checkOut: true,
    lateMinutes: true,
    status: true,
    note: true,
    staff: { select: { fullName: true, employeeCode: true } },
    schedule: {
        select: {
            workDate: true,
            shift: true,
            startTime: true,
            endTime: true,
        },
    },
} satisfies Prisma.AttendanceSelect;

type AttendanceRow = Prisma.AttendanceGetPayload<{
    select: typeof attendanceSelect;
}>;

const shapeAttendance = (row: AttendanceRow) => ({
    attendanceId: row.attendanceId,
    staffId: row.staffId,
    staffName: row.staff.fullName,
    employeeCode: row.staff.employeeCode,
    scheduleId: row.scheduleId,
    workDate: row.schedule.workDate,
    shift: row.schedule.shift,
    startTime: row.schedule.startTime,
    endTime: row.schedule.endTime,
    checkIn: row.checkIn,
    checkOut: row.checkOut,
    lateMinutes: row.lateMinutes,
    status: row.status,
    note: row.note,
});

const clinicDate = (date = new Date()): string => {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: CLINIC_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);
    const value = (type: Intl.DateTimeFormatPartTypes) =>
        parts.find((part) => part.type === type)?.value ?? "";
    return `${value("year")}-${value("month")}-${value("day")}`;
};

const formatClinicTime = (date: Date): string =>
    date.toLocaleTimeString("vi-VN", {
        timeZone: CLINIC_TIME_ZONE,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

const resolveStaff = async (userId: string) => {
    const staff = await prisma.staff.findUnique({
        where: { userId },
        select: {
            staffId: true,
            status: true,
            fullName: true,
        },
    });
    if (!staff) throw new ForbiddenError("Tài khoản không có hồ sơ nhân viên");
    if (staff.status !== "ACTIVE")
        throw new ForbiddenError("Nhân viên không ở trạng thái hoạt động");
    return staff;
};

const verifyQrToken = (token: string): AttendanceQrPayload => {
    try {
        const payload = jwt.verify(token, env.ATTENDANCE_QR_SECRET, {
            audience: QR_AUDIENCE,
            issuer: QR_ISSUER,
        }) as AttendanceQrPayload;
        if (
            payload.purpose !== QR_PURPOSE ||
            !payload.jti ||
            !payload.issuedBy
        ) {
            throw new Error("Invalid attendance QR payload");
        }
        return payload;
    } catch {
        throw new BadRequestError("Mã QR không hợp lệ hoặc đã hết hạn");
    }
};

export const createQrToken = (actorId: string) => {
    const expiresInSeconds = env.ATTENDANCE_QR_EXPIRES_MINUTES * 60;
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
    const token = jwt.sign(
        {
            purpose: QR_PURPOSE,
            jti: crypto.randomUUID(),
            issuedBy: actorId,
        },
        env.ATTENDANCE_QR_SECRET,
        {
            expiresIn: expiresInSeconds,
            audience: QR_AUDIENCE,
            issuer: QR_ISSUER,
        },
    );
    return { token, expiresAt, expiresInSeconds };
};

const loadTodaySchedules = async (staffId: string, now: Date) =>
    prisma.staffSchedule.findMany({
        where: {
            staffId,
            workDate: toWorkDate(clinicDate(now)),
            isWorking: true,
        },
        orderBy: { startTime: "asc" },
        select: {
            scheduleId: true,
            workDate: true,
            shift: true,
            startTime: true,
            endTime: true,
            attendance: {
                select: {
                    attendanceId: true,
                    checkIn: true,
                    checkOut: true,
                },
            },
        },
    });

const chooseSchedule = async (staffId: string, now: Date) => {
    const schedules = await loadTodaySchedules(staffId, now);
    if (schedules.length === 0) {
        throw new NotFoundError("Hôm nay bạn không có ca làm việc");
    }

    const unfinished = schedules.find(
        (schedule) =>
            schedule.attendance?.checkIn && !schedule.attendance.checkOut,
    );
    if (unfinished) return unfinished;

    const earlyMs = env.ATTENDANCE_EARLY_CHECK_IN_MINUTES * 60_000;
    const eligible = schedules
        .filter(
            (schedule) =>
                !schedule.attendance &&
                now.getTime() >= schedule.startTime.getTime() - earlyMs &&
                now <= schedule.endTime,
        )
        .sort(
            (a, b) =>
                Math.abs(a.startTime.getTime() - now.getTime()) -
                Math.abs(b.startTime.getTime() - now.getTime()),
        );
    if (eligible[0]) return eligible[0];

    const next = schedules.find(
        (schedule) => !schedule.attendance && now < schedule.startTime,
    );
    if (next) {
        throw new BadRequestError(
            `Chưa đến thời gian chấm công. Ca tiếp theo bắt đầu lúc ${next.startTime.toLocaleTimeString(
                "vi-VN",
                {
                    timeZone: CLINIC_TIME_ZONE,
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                },
            )}`,
        );
    }
    throw new BadRequestError(
        "Không còn ca làm việc phù hợp để chấm công hôm nay",
    );
};

export const checkAttendance = async (
    actorId: string,
    body: CheckAttendanceBody,
    context: RequestContext = {},
) => {
    const qr = verifyQrToken(body.token);
    const staff = await resolveStaff(actorId);
    const now = new Date();
    const target = await chooseSchedule(staff.staffId, now);

    const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`
            SELECT schedule_id
            FROM staff_schedules
            WHERE schedule_id = ${target.scheduleId}::uuid
            FOR UPDATE
        `;
        const existing = await tx.attendance.findUnique({
            where: { scheduleId: target.scheduleId },
            select: attendanceSelect,
        });

        if (!existing) {
            const rawLateMinutes = Math.max(
                0,
                Math.ceil(
                    (now.getTime() - target.startTime.getTime()) / 60_000,
                ),
            );
            const lateMinutes =
                rawLateMinutes > env.ATTENDANCE_LATE_GRACE_MINUTES
                    ? rawLateMinutes
                    : 0;
            const created = await tx.attendance.create({
                data: {
                    staffId: staff.staffId,
                    scheduleId: target.scheduleId,
                    checkIn: now,
                    lateMinutes,
                    status:
                        lateMinutes > 0
                            ? AttendanceStatus.LATE
                            : AttendanceStatus.PRESENT,
                },
                select: attendanceSelect,
            });
            return { action: "CHECK_IN" as const, attendance: created };
        }

        if (existing.checkOut) {
            throw new BadRequestError("Ca làm việc này đã chấm công đầy đủ");
        }
        if (!existing.checkIn) {
            throw new BadRequestError("Dữ liệu chấm công không hợp lệ");
        }

        const checkOutStart = new Date(
            target.endTime.getTime() -
                env.ATTENDANCE_CHECK_OUT_WINDOW_MINUTES * 60_000,
        );
        if (now < checkOutStart) {
            throw new BadRequestError(
                `Chỉ được check-out trong ${env.ATTENDANCE_CHECK_OUT_WINDOW_MINUTES} phút cuối ca. ` +
                    `Bạn có thể check-out từ ${formatClinicTime(checkOutStart)}`,
            );
        }

        const elapsedSeconds =
            (now.getTime() - existing.checkIn.getTime()) / 1000;
        if (elapsedSeconds < env.ATTENDANCE_DUPLICATE_SCAN_SECONDS) {
            return {
                action: "ALREADY_CHECKED_IN" as const,
                attendance: existing,
            };
        }

        const updated = await tx.attendance.update({
            where: { attendanceId: existing.attendanceId },
            data: { checkOut: now },
            select: attendanceSelect,
        });
        return { action: "CHECK_OUT" as const, attendance: updated };
    });

    if (result.action !== "ALREADY_CHECKED_IN") {
        await writeAudit({
            action:
                result.action === "CHECK_IN"
                    ? AuditAction.ATTENDANCE_CHECKED_IN
                    : AuditAction.ATTENDANCE_CHECKED_OUT,
            entity: "Attendance",
            entityId: result.attendance.attendanceId,
            userId: actorId,
            newValue: {
                action: result.action,
                scheduleId: target.scheduleId,
                qrJti: qr.jti,
                time: now.toISOString(),
            },
            context,
        });
    }

    const message =
        result.action === "CHECK_IN"
            ? result.attendance.status === AttendanceStatus.LATE
                ? `Check-in thành công, đi trễ ${result.attendance.lateMinutes} phút`
                : "Check-in thành công"
            : result.action === "CHECK_OUT"
              ? "Check-out thành công"
              : "Bạn đã check-in ca này";
    return {
        message,
        result: {
            action: result.action,
            attendance: shapeAttendance(result.attendance),
        },
    };
};

export const getMyToday = async (actorId: string) => {
    const staff = await resolveStaff(actorId);
    const schedules = await loadTodaySchedules(staff.staffId, new Date());
    const attendanceIds = schedules
        .map((schedule) => schedule.attendance?.attendanceId)
        .filter((value): value is string => Boolean(value));
    const rows = attendanceIds.length
        ? await prisma.attendance.findMany({
              where: { attendanceId: { in: attendanceIds } },
              select: attendanceSelect,
          })
        : [];
    const byId = new Map(
        rows.map((row) => [row.attendanceId, shapeAttendance(row)]),
    );
    return schedules.map((schedule) => ({
        scheduleId: schedule.scheduleId,
        workDate: schedule.workDate,
        shift: schedule.shift,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        attendance: schedule.attendance
            ? (byId.get(schedule.attendance.attendanceId) ?? null)
            : null,
    }));
};

export const listMyAttendance = async (
    actorId: string,
    { page, limit, from, to }: MyAttendanceQuery,
) => {
    const staff = await resolveStaff(actorId);
    const where: Prisma.AttendanceWhereInput = {
        staffId: staff.staffId,
        schedule: {
            workDate: {
                gte: toWorkDate(from),
                lte: toWorkDate(to),
            },
        },
    };
    const [rows, total] = await Promise.all([
        prisma.attendance.findMany({
            where,
            ...skipTake(page, limit),
            orderBy: { schedule: { startTime: "desc" } },
            select: attendanceSelect,
        }),
        prisma.attendance.count({ where }),
    ]);
    return paginate(rows.map(shapeAttendance), total, page, limit);
};

export const listAttendance = async ({
    page,
    limit,
    staffId,
    status,
    from,
    to,
}: ListAttendanceQuery) => {
    const where: Prisma.AttendanceWhereInput = {
        ...(staffId ? { staffId } : {}),
        ...(status ? { status } : {}),
        schedule: {
            workDate: {
                gte: toWorkDate(from),
                lte: toWorkDate(to),
            },
        },
    };
    const [rows, total] = await Promise.all([
        prisma.attendance.findMany({
            where,
            ...skipTake(page, limit),
            orderBy: { schedule: { startTime: "desc" } },
            select: attendanceSelect,
        }),
        prisma.attendance.count({ where }),
    ]);
    return paginate(rows.map(shapeAttendance), total, page, limit);
};
