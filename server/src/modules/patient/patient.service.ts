import { Gender, Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../shared/configs/prisma.js";
import { AuditAction, writeAudit } from "../../shared/services/audit.service.js";
import { ConflictError, NotFoundError } from "../../shared/utils/AppError.js";
import { paginate, skipTake } from "../../shared/utils/paginate.js";
import { nextPatientCode } from "../../shared/utils/patient-code.js";
import type { RequestContext } from "../../shared/utils/request-context.js";
import { withUniqueCodeRetry } from "../../shared/utils/unique-code.js";
import { normalizeName } from "../../shared/utils/text.js";
import type {
    CreatePatientBody, DuplicatesQuery, ListPatientsQuery, PatientIdParams, UpdatePatientBody,
} from "./patient.schema.js";

const candidateSelect = {
    patientId: true, patientCode: true, fullName: true,
    phone: true, dob: true, gender: true,
} satisfies Prisma.PatientSelect;

const listSelect = {
    ...candidateSelect,
    userId: true, createdAt: true, deletedAt: true,
} satisfies Prisma.PatientSelect;

const detailSelect = {
    ...listSelect,
    citizenId: true, address: true, allergy: true, note: true, updatedAt: true,
} satisfies Prisma.PatientSelect;

const shapeList = (p: {
    patientId: string; patientCode: string; fullName: string; phone: string | null;
    dob: Date | null; gender: string; userId: string | null; createdAt: Date; deletedAt: Date | null;
}) => ({
    patientId: p.patientId,
    patientCode: p.patientCode,
    fullName: p.fullName,
    phone: p.phone,
    dob: p.dob,
    gender: p.gender,
    hasAccount: p.userId !== null,
    createdAt: p.createdAt,
    deletedAt: p.deletedAt,
});

const shapeDetail = (p: Prisma.PatientGetPayload<{ select: typeof detailSelect }>) => ({
    ...shapeList(p),
    citizenId: p.citizenId,
    address: p.address,
    allergy: p.allergy,
    note: p.note,
    updatedAt: p.updatedAt,
});
const findByPhone = (phone: string) =>
    prisma.patient.findMany({
        where: { phone, deletedAt: null },
        select: candidateSelect,
        take: 10,
    });
export const createPatientRecord = async (
    tx: Prisma.TransactionClient,
    profile: {
        fullName: string;
        phone?: string;
        citizenId?: string;
        dob?: Date;
        gender?: Gender;
    },
) => {
    const patientCode = await nextPatientCode(tx);

    return tx.patient.create({
        data: {
            ...profile,
            patientCode,
            fullNameSearch: normalizeName(profile.fullName),
        },
        select: detailSelect,
    });
};
export const checkDuplicates = async ({ phone, citizenId, fullName }: DuplicatesQuery) => {
    const or: Prisma.PatientWhereInput[] = [
        ...(phone ? [{ phone }] : []),
        ...(citizenId ? [{ citizenId }] : []),
        ...(fullName ? [{ fullNameSearch: normalizeName(fullName) }] : []),
    ];
    return prisma.patient.findMany({
        where: { deletedAt: null, OR: or },
        select: candidateSelect,
        orderBy: { createdAt: "desc" },
        take: 20,
    });
};

export const createPatient = async (actorId: string, data: CreatePatientBody, context: RequestContext = {},) => {
    const { confirmDuplicate, ...profile } = data;
    if (profile.citizenId) {
        const existing = await prisma.patient.findFirst({
            where: { citizenId: profile.citizenId, deletedAt: null },
            select: candidateSelect,
        });
        if (existing) {
            throw new ConflictError("CCCD này đã thuộc về một bệnh nhân khác", {
                reason: "DUPLICATE_CITIZEN_ID",
                candidates: [existing],
            });
        }
    }
    if (profile.phone && !confirmDuplicate) {
        const candidates = await findByPhone(profile.phone);
        if (candidates.length) {
            throw new ConflictError(
                "Đã có bệnh nhân dùng số điện thoại này. Kiểm tra lại hoặc gửi confirmDuplicate=true nếu chắc chắn là người khác.",
                { reason: "DUPLICATE_PHONE", candidates },
            );
        }
    }

    const patient = await withUniqueCodeRetry(
        "patient_code", "Không tạo được mã bệnh nhân, vui lòng thử lại",
        () => prisma.$transaction(async (tx) => {
            return createPatientRecord(tx, profile);
        }),
    );

    await writeAudit({
        action: AuditAction.PATIENT_CREATED, entity: "Patient",
        entityId: patient.patientId, userId: actorId,
        newValue: { patientCode: patient.patientCode, fullName: patient.fullName },
        context,
    });
    return { message: "Tạo hồ sơ bệnh nhân thành công", patient: shapeDetail(patient) };
};

export const listPatients = async (
    { page, limit, search, gender, includeDeleted }: ListPatientsQuery,
) => {
    const where: Prisma.PatientWhereInput = {
        ...(includeDeleted ? {} : { deletedAt: null }),
        ...(gender ? { gender } : {}),
        ...(search
            ? {
                OR: [
                    { fullNameSearch: { contains: normalizeName(search) } },
                    { phone: { contains: search } },
                    { patientCode: { contains: search, mode: "insensitive" } },
                    { citizenId: { contains: search } },
                ],
            }
            : {}),
    };

    const [rows, total] = await Promise.all([
        prisma.patient.findMany({
            where, ...skipTake(page, limit),
            orderBy: { createdAt: "desc" },
            select: listSelect,
        }),
        prisma.patient.count({ where }),
    ]);
    return paginate(rows.map(shapeList), total, page, limit);
};

export const getPatient = async ({ patientId }: PatientIdParams) => {
    const p = await prisma.patient.findUnique({ where: { patientId }, select: detailSelect });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bệnh nhân");
    }
    // Cảnh báo bỏ hẹn: hiện ở màn đặt lịch để lễ tân lưu ý bệnh nhân hay no-show.
    const [noShowCount, totalAppointments] = await Promise.all([
        prisma.appointment.count({ where: { patientId, status: "NO_SHOW" } }),
        prisma.appointment.count({ where: { patientId } }),
    ]);
    return { ...shapeDetail(p), noShowCount, totalAppointments };
};

export const updatePatient = async (
    actorId: string, { patientId }: PatientIdParams, data: UpdatePatientBody, context: RequestContext = {},
) => {
    const current = await prisma.patient.findFirst({
        where: { patientId, deletedAt: null },
        select: { patientId: true },
    });
    if (!current) {
        throw new NotFoundError("Không tìm thấy bệnh nhân");
    }

    const patient = await prisma.patient.update({
        where: { patientId },
        data: {
            ...data,
            ...(data.fullName !== undefined ? { fullNameSearch: normalizeName(data.fullName) } : {}),
        },
        select: detailSelect,
    });
    await writeAudit({
        action: AuditAction.PATIENT_UPDATED, entity: "Patient",
        entityId: patientId, userId: actorId,
        newValue: { changedFields: Object.keys(data) },
        context,
    });
    return { message: "Cập nhật hồ sơ thành công", patient: shapeDetail(patient) };
};

export const deletePatient = async (
    actorId: string, { patientId }: PatientIdParams, context: RequestContext = {},
) => {
    const current = await prisma.patient.findFirst({
        where: { patientId, deletedAt: null },
        select: { patientId: true },
    });
    if (!current) {
        throw new NotFoundError("Không tìm thấy bệnh nhân");
    }

    await prisma.patient.update({ where: { patientId }, data: { deletedAt: new Date() } });

    await writeAudit({
        action: AuditAction.PATIENT_DELETED, entity: "Patient",
        entityId: patientId, userId: actorId, context,
    });
    return { message: "Đã xoá hồ sơ bệnh nhân" };
};

export const restorePatient = async (
    actorId: string, { patientId }: PatientIdParams, context: RequestContext = {},
) => {
    const current = await prisma.patient.findUnique({
        where: { patientId },
        select: { patientId: true, deletedAt: true },
    });
    if (!current) {
        throw new NotFoundError("Không tìm thấy bệnh nhân");
    }
    if (!current.deletedAt) {
        return { message: "Hồ sơ vẫn đang hoạt động" };
    }

    const patient = await prisma.patient.update({
        where: { patientId }, data: { deletedAt: null }, select: detailSelect,
    });

    await writeAudit({
        action: AuditAction.PATIENT_RESTORED, entity: "Patient",
        entityId: patientId, userId: actorId, context,
    });
    return { message: "Đã khôi phục hồ sơ", patient: shapeDetail(patient) };
};