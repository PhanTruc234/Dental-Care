import crypto from "crypto";
import { Prisma } from "../../generated/prisma/client.js";
import { AppointmentStatus, Role, TreatmentStatus } from "../../generated/prisma/enums.js";
import { prisma } from "../../shared/configs/prisma.js";
import { AuditAction, writeAudit } from "../../shared/services/audit.service.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../../shared/utils/AppError.js";
import { paginate, skipTake } from "../../shared/utils/paginate.js";
import type { RequestContext } from "../../shared/utils/request-context.js";
import { normalizeName } from "../../shared/utils/text.js";
import { deductStockFEFO } from "../inventory/inventory.service.js";
import { deleteFile, getPresignedUrl, uploadFile } from "../../shared/services/storage.service.js";
import type {
    AddItemBody, AddPrescriptionBody, AttachmentIdParams, CreateRecordBody, ItemIdParams,
    ListRecordsQuery, PrescriptionIdParams, RecordIdParams, UpdateRecordBody, UploadAttachmentBody, VoidBody,
} from "./treatment.schema.js";
const ATTACHMENT_URL_TTL = 300;
const APPOINTMENT_AUTO_COMPLETE_STATUSES: AppointmentStatus[] = [
    AppointmentStatus.PENDING,
    AppointmentStatus.CONFIRMED,
    AppointmentStatus.CHECKED_IN,
    AppointmentStatus.NO_SHOW,
];

const resolveStaffId = async (userId: string) => {
    const s = await prisma.staff.findUnique({ where: { userId }, select: { staffId: true } });
    return s?.staffId ?? null;
};

const matchesAllergy = (allergy: string | null, medicineName: string) => {
    if (!allergy) return false;
    const a = normalizeName(allergy);
    return normalizeName(medicineName).split(" ").filter((t) => t.length >= 4).some((t) => a.includes(t));
};

const detailSelect = {
    treatmentRecordId: true, status: true, appointmentId: true,
    diagnosis: true, treatmentPlan: true, note: true, treatedAt: true, createdAt: true,
    patient: { select: { patientId: true, patientCode: true, fullName: true, allergy: true } },
    dentist: { select: { staffId: true, fullName: true } },
    treatmentItems: { select: { treatmentItemId: true, serviceId: true, serviceName: true, serviceCode: true, quantity: true, unitPrice: true, commissionRate: true } },
    prescriptions: { select: { prescriptionId: true, medicineId: true, medicineName: true, medicineCode: true, quantity: true, unitPrice: true, dosage: true, instruction: true } },
    medicalAttachments: { select: { attachmentId: true, type: true, fileName: true, uploadedAt: true }, orderBy: { uploadedAt: "desc" } },
} satisfies Prisma.TreatmentRecordSelect;

type RecordRow = Prisma.TreatmentRecordGetPayload<{ select: typeof detailSelect }>;

const shapeRecord = (r: RecordRow) => ({
    treatmentRecordId: r.treatmentRecordId,
    status: r.status,
    appointmentId: r.appointmentId,
    diagnosis: r.diagnosis,
    treatmentPlan: r.treatmentPlan,
    note: r.note,
    treatedAt: r.treatedAt,
    createdAt: r.createdAt,
    patient: r.patient,
    dentist: r.dentist,
    items: r.treatmentItems.map((i) => ({ ...i, unitPrice: Number(i.unitPrice), commissionRate: Number(i.commissionRate) })),
    prescriptions: r.prescriptions.map((p) => ({ ...p, unitPrice: Number(p.unitPrice) })),
    attachments: r.medicalAttachments,
});

const loadDetail = async (treatmentRecordId: string) => {
    const r = await prisma.treatmentRecord.findUnique(
        {
            where: {
                treatmentRecordId
            },
            select: detailSelect
        }
    );
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ điều trị");
    }
    return r;
};
export const createRecord = async (actorId: string, data: CreateRecordBody, context: RequestContext = {}) => {
    const dentistId = data.dentistId ?? (await resolveStaffId(actorId));
    if (!dentistId) {
        throw new BadRequestError("Không xác định được bác sĩ điều trị");
    }
    const dentist = await prisma.staff.findUnique(
        {
            where: {
                staffId: dentistId
            },
            select: {
                user: {
                    select: {
                        role: true
                    }
                }
            }
        });
    if (!dentist || dentist.user.role !== Role.DENTIST) {
        throw new BadRequestError("Người điều trị phải là bác sĩ");
    }

    const patient = await prisma.patient.findFirst(
        {
            where: {
                patientId: data.patientId,
                deletedAt: null
            },
            select: {
                patientId: true
            }
        });
    if (!patient) {
        throw new BadRequestError("Bệnh nhân không tồn tại");
    }
    const result = await prisma.$transaction(async (tx) => {
        let appointmentStatusBefore: AppointmentStatus | null = null;
        let appointmentAutoCompleted = false;

        if (data.appointmentId) {
            const appt = await tx.appointment.findUnique({
                where: { appointmentId: data.appointmentId },
                select: {
                    patientId: true,
                    status: true,
                    scheduledAt: true,
                    treatmentRecord: { select: { treatmentRecordId: true } },
                },
            });
            if (!appt) {
                throw new BadRequestError("Lịch hẹn không tồn tại");
            }
            if (appt.patientId !== data.patientId) {
                throw new BadRequestError("Lịch hẹn không thuộc bệnh nhân này");
            }
            if (appt.treatmentRecord) {
                throw new ConflictError("Lịch hẹn này đã có hồ sơ điều trị");
            }
            if (appt.status === AppointmentStatus.CANCELLED) {
                throw new BadRequestError("Không thể tạo hồ sơ từ lịch hẹn đã huỷ");
            }
            if (appt.scheduledAt.getTime() > Date.now() && appt.status !== AppointmentStatus.COMPLETED) {
                throw new BadRequestError("Lịch hẹn chưa đến giờ khám");
            }
            appointmentStatusBefore = appt.status;
        }

        const created = await tx.treatmentRecord.create({
            data: {
                patientId: data.patientId,
                dentistId,
                appointmentId: data.appointmentId ?? null,
                diagnosis: data.diagnosis,
                treatmentPlan: data.treatmentPlan,
                note: data.note,
                treatedAt: data.treatedAt ?? new Date(),
            },
            select: { treatmentRecordId: true },
        });

        if (
            data.appointmentId
            && appointmentStatusBefore
            && APPOINTMENT_AUTO_COMPLETE_STATUSES.includes(appointmentStatusBefore)
        ) {
            await tx.appointment.update({
                where: { appointmentId: data.appointmentId },
                data: {
                    status: AppointmentStatus.COMPLETED,
                    completedAt: new Date(),
                },
            });
            appointmentAutoCompleted = true;
        }

        return { created, appointmentStatusBefore, appointmentAutoCompleted };
    });

    if (data.appointmentId && result.appointmentAutoCompleted && result.appointmentStatusBefore) {
        await writeAudit({
            action: AuditAction.APPOINTMENT_COMPLETED,
            entity: "Appointment",
            entityId: data.appointmentId,
            userId: actorId,
            oldValue: { status: result.appointmentStatusBefore },
            newValue: {
                status: AppointmentStatus.COMPLETED,
                auto: true,
                source: "TREATMENT_RECORD",
                treatmentRecordId: result.created.treatmentRecordId,
            },
            context,
        });
    }

    await writeAudit({
        action: AuditAction.TREATMENT_CREATED,
        entity: "TreatmentRecord",
        entityId: result.created.treatmentRecordId,
        userId: actorId,
        newValue: {
            patientId: data.patientId,
            dentistId,
            appointmentId: data.appointmentId ?? null,
            appointmentAutoCompleted: result.appointmentAutoCompleted,
        },
        context
    });
    return {
        message: result.appointmentAutoCompleted
            ? "Tạo hồ sơ thành công, lịch hẹn đã chuyển sang hoàn thành"
            : "Tạo hồ sơ điều trị thành công",
        record: shapeRecord(await loadDetail(result.created.treatmentRecordId))
    };
};

export const updateRecord = async (_actorId: string, { treatmentRecordId }: RecordIdParams, data: UpdateRecordBody) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true
        }
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status !== TreatmentStatus.DRAFT) {
        throw new BadRequestError("Hồ sơ đã chốt hoặc đã huỷ, không sửa được");
    }
    await prisma.treatmentRecord.update({
        where: {
            treatmentRecordId
        },
        data
    });
    return {
        message: "Cập nhật hồ sơ thành công",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const addTreatmentItem = async (_actorId: string, { treatmentRecordId }: RecordIdParams, data: AddItemBody) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true
        }
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status !== TreatmentStatus.DRAFT) {
        throw new BadRequestError("Hồ sơ đã chốt hoặc đã huỷ, không sửa được");
    }
    const service = await prisma.service.findUnique({
        where: {
            serviceId: data.serviceId
        },
        select: {
            name: true,
            code: true,
            price: true,
            commissionRate: true,
            isActive: true
        }
    });
    if (!service) {
        throw new BadRequestError("Dịch vụ không tồn tại");
    }
    if (!service.isActive) {
        throw new BadRequestError("Dịch vụ đã ngừng cung cấp");
    }
    await prisma.treatmentItem.create({
        data: {
            treatmentRecordId,
            serviceId: data.serviceId,
            quantity: data.quantity,
            serviceName: service.name,
            serviceCode: service.code,
            unitPrice: service.price,
            commissionRate: service.commissionRate,
        },
    });
    return {
        message: "Đã thêm dịch vụ",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const removeItem = async (_actorId: string, { treatmentRecordId, treatmentItemId }: ItemIdParams) => {
    const r = await prisma.treatmentRecord.findUnique(
        {
            where: {
                treatmentRecordId
            },
            select: {
                status: true
            }
        });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status !== TreatmentStatus.DRAFT) {
        throw new BadRequestError("Hồ sơ đã chốt hoặc đã huỷ, không sửa được");
    }
    const del = await prisma.treatmentItem.deleteMany({
        where: {
            treatmentItemId,
            treatmentRecordId
        }
    });
    if (del.count === 0) {
        throw new NotFoundError("Không tìm thấy dịch vụ trong hồ sơ");
    }
    return {
        message: "Đã xoá dịch vụ",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const addPrescription = async (actorId: string, { treatmentRecordId }: RecordIdParams, data: AddPrescriptionBody, context: RequestContext = {}) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true,
            patient: {
                select: {
                    allergy: true
                }
            }
        }
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status !== TreatmentStatus.DRAFT) {
        throw new BadRequestError("Hồ sơ đã chốt hoặc đã huỷ, không sửa được");
    }

    const medicine = await prisma.medicine.findUnique({
        where: {
            medicineId: data.medicineId
        },
        select: {
            name: true,
            code: true,
            sellingPrice: true,
            isActive: true
        }
    });
    if (!medicine) {
        throw new BadRequestError("Thuốc không tồn tại");
    }
    if (!medicine.isActive) {
        throw new BadRequestError("Thuốc đã ngừng cung cấp");
    }
    if (matchesAllergy(r.patient.allergy, medicine.name) && !data.confirmAllergy) {
        throw new ConflictError("Bệnh nhân có tiền sử dị ứng với thuốc này. Gửi confirmAllergy=true để kê bất chấp.", {
            reason: "ALLERGY_WARNING", allergy: r.patient.allergy, medicine: medicine.name,
        });
    }

    await prisma.prescription.create({
        data: {
            treatmentRecordId,
            medicineId: data.medicineId,
            quantity: data.quantity,
            medicineName: medicine.name,
            medicineCode: medicine.code,
            unitPrice: medicine.sellingPrice,
            dosage: data.dosage,
            instruction: data.instruction,
        },
    });

    if (matchesAllergy(r.patient.allergy, medicine.name)) {
        await writeAudit({
            action: AuditAction.ALLERGY_OVERRIDDEN,
            entity: "TreatmentRecord",
            entityId: treatmentRecordId,
            userId: actorId,
            newValue: {
                medicine: medicine.name,
                allergy: r.patient.allergy
            },
            context
        });
    }
    return {
        message: "Đã kê thuốc",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const removePrescription = async (_actorId: string, { treatmentRecordId, prescriptionId }: PrescriptionIdParams) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true
        }
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status !== TreatmentStatus.DRAFT) {
        throw new BadRequestError("Hồ sơ đã chốt hoặc đã huỷ, không sửa được");
    }
    const del = await prisma.prescription.deleteMany({
        where: {
            prescriptionId,
            treatmentRecordId
        }
    });
    if (del.count === 0) {
        throw new NotFoundError("Không tìm thấy đơn thuốc");
    }
    return {
        message: "Đã xoá đơn thuốc",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const finalizeRecord = async (actorId: string, { treatmentRecordId }: RecordIdParams, context: RequestContext = {}) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true,
            prescriptions: {
                select: {
                    prescriptionId: true,
                    medicineId: true,
                    medicineName: true,
                    quantity: true
                }
            }
        },
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status !== TreatmentStatus.DRAFT) {
        throw new BadRequestError("Hồ sơ đã chốt hoặc đã huỷ, không sửa được");
    }

    const createdById = await resolveStaffId(actorId);
    await prisma.$transaction(async (tx) => {
        for (const p of r.prescriptions) {
            await deductStockFEFO(tx, {
                medicineId: p.medicineId,
                quantity: p.quantity,
                createdById,
                reason: `Kê đơn ${p.medicineName} - hồ sơ ${treatmentRecordId} (prescription ${p.prescriptionId})`,
            });
        }
        await tx.treatmentRecord.update({
            where: {
                treatmentRecordId
            },
            data: {
                status: TreatmentStatus.FINALIZED
            }
        });
    });

    await writeAudit({
        action: AuditAction.TREATMENT_FINALIZED,
        entity: "TreatmentRecord",
        entityId: treatmentRecordId,
        userId: actorId,
        oldValue: {
            status: TreatmentStatus.DRAFT
        },
        newValue: {
            status: TreatmentStatus.FINALIZED,
            prescriptions: r.prescriptions.length
        },
        context
    });
    return {
        message: "Đã chốt hồ sơ điều trị",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const voidRecord = async (actorId: string, { treatmentRecordId }: RecordIdParams, data: VoidBody, context: RequestContext = {}) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true
        }
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status === TreatmentStatus.VOIDED) {
        return {
            message: "Hồ sơ đã ở trạng thái huỷ",
            record: shapeRecord(await loadDetail(treatmentRecordId))
        };
    }
    await prisma.treatmentRecord.update({
        where: {
            treatmentRecordId
        },
        data: {
            status: TreatmentStatus.VOIDED
        }
    });
    await writeAudit({
        action: AuditAction.TREATMENT_VOIDED,
        entity: "TreatmentRecord",
        entityId: treatmentRecordId,
        userId: actorId,
        oldValue: {
            status: r.status
        }, newValue: {
            status: TreatmentStatus.VOIDED,
            reason: data.reason
        },
        context
    });
    return {
        message: "Đã huỷ hồ sơ",
        record: shapeRecord(await loadDetail(treatmentRecordId))
    };
};

export const getRecord = async ({ treatmentRecordId }: RecordIdParams) => shapeRecord(await loadDetail(treatmentRecordId));

export const listRecords = async ({ page, limit, search, patientId, dentistId, status, from, to, withoutInvoice }: ListRecordsQuery) => {
    const treatedAt: Prisma.DateTimeFilter = {};
    if (from) {
        treatedAt.gte = new Date(`${from}T00:00:00Z`);
    }
    if (to) {
        treatedAt.lt = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000);
    }
    const where: Prisma.TreatmentRecordWhereInput = {
        ...(search
            ? {
                OR: [
                    { patient: { fullNameSearch: { contains: normalizeName(search) } } },
                    { patient: { patientCode: { contains: search, mode: "insensitive" } } },
                    { patient: { phone: { contains: search } } },
                    { dentist: { fullName: { contains: search, mode: "insensitive" } } },
                ],
            }
            : {}),
        ...(patientId ? { patientId } : {}),
        ...(dentistId ? { dentistId } : {}),
        ...(status ? { status } : {}),
        ...(from || to ? { treatedAt } : {}),
        ...(withoutInvoice ? { invoice: { is: null } } : {}),
    };
    const [rows, total] = await Promise.all([
        prisma.treatmentRecord.findMany({
            where,
            ...skipTake(page, limit),
            orderBy: { treatedAt: "desc" },
            select: {
                treatmentRecordId: true,
                status: true,
                diagnosis: true,
                treatedAt: true,
                patient: {
                    select: {
                        fullName: true,
                        patientCode: true,
                        phone: true
                    }
                },
                dentist: {
                    select: {
                        fullName: true
                    }
                }
            },
        }),
        prisma.treatmentRecord.count({ where }),
    ]);
    return paginate(rows.map((r) => ({
        treatmentRecordId: r.treatmentRecordId,
        status: r.status,
        diagnosis: r.diagnosis,
        treatedAt: r.treatedAt,
        patientName: r.patient.fullName,
        patientCode: r.patient.patientCode,
        patientPhone: r.patient.phone,
        dentistName: r.dentist.fullName
    })), total, page, limit);
};

export const uploadAttachment = async (actorId: string, { treatmentRecordId }: RecordIdParams, data: UploadAttachmentBody, file: Express.Multer.File, context: RequestContext = {}) => {
    const r = await prisma.treatmentRecord.findUnique({
        where: {
            treatmentRecordId
        },
        select: {
            status: true
        }
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hồ sơ");
    }
    if (r.status === TreatmentStatus.VOIDED) {
        throw new BadRequestError("Hồ sơ đã huỷ, không đính kèm được");
    }

    const safeName = file.originalname.replace(/[^\w.\-]+/g, "_").slice(-100);
    const key = `treatments/${treatmentRecordId}/${crypto.randomUUID()}-${safeName}`;
    await uploadFile(key, file.buffer, file.mimetype);

    const attachment = await prisma.medicalAttachment.create({
        data: {
            treatmentRecordId,
            type: data.type,
            fileName: file.originalname,
            fileUrl: key
        },
        select: {
            attachmentId: true,
            type: true,
            fileName: true,
            uploadedAt: true
        },
    });
    await writeAudit({
        action: AuditAction.ATTACHMENT_UPLOADED,
        entity: "MedicalAttachment",
        entityId: attachment.attachmentId,
        userId: actorId,
        newValue: {
            treatmentRecordId,
            type: data.type,
            fileName: file.originalname
        },
        context
    });
    return { message: "Tải lên thành công", attachment };
};

export const getAttachmentUrl = async (_actorId: string, { attachmentId }: AttachmentIdParams) => {
    const att = await prisma.medicalAttachment.findUnique({
        where: {
            attachmentId
        },
        select: {
            fileUrl: true
        }
    });
    if (!att) {
        throw new NotFoundError("Không tìm thấy tệp");
    }
    const url = await getPresignedUrl(att.fileUrl, ATTACHMENT_URL_TTL);
    return { url, expiresIn: ATTACHMENT_URL_TTL };
};

export const deleteAttachment = async (_actorId: string, { attachmentId }: AttachmentIdParams) => {
    const att = await prisma.medicalAttachment.findUnique({
        where: {
            attachmentId
        },
        select: {
            fileUrl: true
        }
    });
    if (!att) {
        throw new NotFoundError("Không tìm thấy tệp");
    }
    await deleteFile(att.fileUrl);
    await prisma.medicalAttachment.delete({
        where: {
            attachmentId
        }
    });
    return { message: "Đã xoá tệp" };
};
