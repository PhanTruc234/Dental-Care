import { Prisma } from "../../generated/prisma/client.js";
import { Role, Shift, StaffStatus } from "../../generated/prisma/enums.js";
import { prisma } from "../../shared/configs/prisma.js";
import { AuditAction, writeAudit } from "../../shared/services/audit.service.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../../shared/utils/AppError.js";
import type { RequestContext } from "../../shared/utils/request-context.js";
import { shiftTimes, toWorkDate } from "./schedule.config.js";
import {
    ScheduleMode,
    type BulkCreateScheduleBody, type CopySchedulesBody, type CreateScheduleBody, type ListSchedulesQuery,
    type ScheduleIdParams, type UpdateScheduleBody,
} from "./schedule.schema.js";

const select = {
    scheduleId: true, staffId: true, workDate: true, shift: true,
    startTime: true, endTime: true, isWorking: true, note: true,
    staff: { select: { fullName: true } },
} satisfies Prisma.StaffScheduleSelect;

const shape = (s: {
    scheduleId: string; staffId: string; workDate: Date; shift: Shift;
    startTime: Date; endTime: Date; isWorking: boolean; note: string | null;
    staff: { fullName: string };
}) => ({
    scheduleId: s.scheduleId,
    staffId: s.staffId,
    staffName: s.staff.fullName,
    workDate: s.workDate,
    shift: s.shift,
    startTime: s.startTime,
    endTime: s.endTime,
    isWorking: s.isWorking,
    note: s.note,
});
const assertStaffActive = async (staffId: string) => {
    const st = await prisma.staff.findUnique({ where: { staffId }, select: { status: true } });
    if (!st) {
        throw new BadRequestError("Nhân viên không tồn tại");
    }
    if (st.status !== StaffStatus.ACTIVE) {
        throw new BadRequestError("Chỉ xếp ca được cho nhân viên đang ở trạng thái ACTIVE");
    }
};

const resolveStaffScope = async (
    actorId: string,
    role: Role,
    requestedStaffId?: string,
) => {
    if (role !== Role.DENTIST) return requestedStaffId;
    const staff = await prisma.staff.findUnique({
        where: { userId: actorId },
        select: { staffId: true },
    });
    if (!staff) throw new ForbiddenError("Tài khoản bác sĩ chưa có hồ sơ nhân viên");
    return staff.staffId;
};

export const createSchedule = async (
    actorId: string, data: CreateScheduleBody, context: RequestContext = {},
) => {
    const { staffId, workDate, shift, isWorking, note, mode, endTime, startTime } = data;
    await assertStaffActive(staffId);
    const dup = await prisma.staffSchedule.findUnique({
        where: { staffId_workDate_shift: { staffId, workDate: toWorkDate(workDate), shift } },
        select: { scheduleId: true },
    });
    if (dup) {
        throw new ConflictError(`Nhân viên đã có ca ${shift} ngày ${workDate}`);
    }
    let scheduleStart: Date;
    let scheduleEnd: Date;
    if (mode === ScheduleMode.SHIFT) {
        ({ startTime: scheduleStart, endTime: scheduleEnd } = shiftTimes(workDate, shift));
    } else {
        scheduleStart = new Date(`${workDate}T${startTime}:00+07:00`);
        scheduleEnd = new Date(`${workDate}T${endTime}:00+07:00`);
    }
    const s = await prisma.staffSchedule.create({
        data: {
            staffId,
            workDate: toWorkDate(workDate),
            shift,
            startTime: scheduleStart,
            endTime: scheduleEnd,
            isWorking,
            note,
        },
        select,
    });

    await writeAudit({
        action: AuditAction.SCHEDULE_CREATED, entity: "StaffSchedule",
        entityId: s.scheduleId, userId: actorId,
        newValue: { staffId, workDate, shift, isWorking },
        context,
    });
    return { message: "Xếp ca thành công", schedule: shape(s) };
};

export const bulkCreateSchedules = async (
    actorId: string, data: BulkCreateScheduleBody, context: RequestContext = {},
) => {
    const { staffId, dates, shifts, note } = data;
    await assertStaffActive(staffId);

    // Tích Descartes ngày × ca
    const rows = dates.flatMap((d) =>
        shifts.map((shift) => {
            const { startTime, endTime } = shiftTimes(d, shift);
            return { staffId, workDate: toWorkDate(d), shift, startTime, endTime, isWorking: true, note };
        }),
    );
    const requested = rows.length;

    // skipDuplicates: bỏ qua ca đã tồn tại thay vì nổ toàn bộ.
    const result = await prisma.staffSchedule.createMany({ data: rows, skipDuplicates: true });
    const created = result.count;
    const skipped = requested - created;

    await writeAudit({
        action: AuditAction.SCHEDULE_BULK_CREATED, entity: "StaffSchedule",
        entityId: staffId, userId: actorId,
        newValue: { staffId, requested, created, skipped },
        context,
    });
    return { message: "Xếp ca hàng loạt xong", result: { requested, created, skipped } };
};

export const listSchedules = async (
    actorId: string,
    role: Role,
    { staffId: requestedStaffId, shift, from, to, isWorking }: ListSchedulesQuery,
) => {
    const staffId = await resolveStaffScope(actorId, role, requestedStaffId);
    const rows = await prisma.staffSchedule.findMany({
        where: {
            workDate: { gte: toWorkDate(from), lte: toWorkDate(to) },
            ...(staffId ? { staffId } : {}),
            ...(shift ? { shift } : {}),
            ...(isWorking === undefined ? {} : { isWorking }),
        },
        orderBy: [{ workDate: "asc" }, { shift: "asc" }],
        select,
    });
    return rows.map(shape);
};

export const getSchedule = async (
    actorId: string,
    role: Role,
    { scheduleId }: ScheduleIdParams,
) => {
    const staffId = await resolveStaffScope(actorId, role);
    const s = await prisma.staffSchedule.findFirst({
        where: {
            scheduleId,
            ...(staffId ? { staffId } : {}),
        },
        select,
    });
    if (!s) throw new NotFoundError("Không tìm thấy ca làm việc");
    return shape(s);
};

export const updateSchedule = async (
    actorId: string, { scheduleId }: ScheduleIdParams, data: UpdateScheduleBody, context: RequestContext = {},
) => {
    const current = await prisma.staffSchedule.findUnique({
        where: { scheduleId }, select: { scheduleId: true },
    });
    if (!current) throw new NotFoundError("Không tìm thấy ca làm việc");

    const s = await prisma.staffSchedule.update({ where: { scheduleId }, data, select });

    await writeAudit({
        action: AuditAction.SCHEDULE_UPDATED, entity: "StaffSchedule",
        entityId: scheduleId, userId: actorId,
        newValue: { changedFields: Object.keys(data) },
        context,
    });
    return { message: "Cập nhật ca thành công", schedule: shape(s) };
};

export const deleteSchedule = async (
    actorId: string, { scheduleId }: ScheduleIdParams, context: RequestContext = {},
) => {
    const s = await prisma.staffSchedule.findUnique({
        where: { scheduleId },
        select: {
            scheduleId: true,
            _count: { select: { appointments: true } },
            attendance: { select: { attendanceId: true } },
        },
    });
    if (!s) throw new NotFoundError("Không tìm thấy ca làm việc");
    // Ca đã có lịch hẹn (GĐ5) hoặc đã chấm công (GĐ9) thì xoá sẽ mất dữ liệu tham chiếu.
    if (s._count.appointments > 0) {
        throw new BadRequestError(`Ca này đã có ${s._count.appointments} lịch hẹn, không thể xoá`);
    }
    if (s.attendance) {
        throw new BadRequestError("Ca này đã có chấm công, không thể xoá");
    }

    await prisma.staffSchedule.delete({ where: { scheduleId } });

    await writeAudit({
        action: AuditAction.SCHEDULE_DELETED, entity: "StaffSchedule",
        entityId: scheduleId, userId: actorId, context,
    });
    return { message: "Đã xoá ca làm việc" };
};
export const copySchedules = async (
    actorId: string, data: CopySchedulesBody, context: RequestContext = {},
) => {
    const { sourceFrom, sourceTo, targetFrom, staffId } = data;
    const offsetMs = Date.parse(`${targetFrom}T00:00:00Z`) - Date.parse(`${sourceFrom}T00:00:00Z`);
    if (offsetMs === 0) throw new BadRequestError("Ngày đích trùng ngày nguồn");

    const source = await prisma.staffSchedule.findMany({
        where: {
            workDate: { gte: toWorkDate(sourceFrom), lte: toWorkDate(sourceTo) },
            ...(staffId ? { staffId } : {}),
        },
        select: { staffId: true, workDate: true, shift: true, isWorking: true, note: true },
    });
    if (source.length === 0) {
        return {
            message: "Không có ca nào trong khoảng nguồn để sao chép",
            result: { sourceCount: 0, created: 0, skipped: 0 },
        };
    }

    const rows = source.map((s) => {
        // workDate đọc về là midnight UTC; +offset (bội số nguyên của ngày) vẫn midnight UTC.
        const newDateStr = new Date(s.workDate.getTime() + offsetMs).toISOString().slice(0, 10);
        const { startTime, endTime } = shiftTimes(newDateStr, s.shift);
        return {
            staffId: s.staffId, workDate: toWorkDate(newDateStr), shift: s.shift,
            startTime, endTime, isWorking: s.isWorking, note: s.note,
        };
    });

    const result = await prisma.staffSchedule.createMany({ data: rows, skipDuplicates: true });
    const created = result.count;
    const skipped = rows.length - created;

    await writeAudit({
        action: AuditAction.SCHEDULE_COPIED, entity: "StaffSchedule",
        entityId: staffId ?? null, userId: actorId,
        newValue: { sourceFrom, sourceTo, targetFrom, staffId: staffId ?? "ALL", sourceCount: source.length, created, skipped },
        context,
    });
    return {
        message: "Sao chép lịch xong",
        result: { sourceCount: source.length, created, skipped },
    };
};
