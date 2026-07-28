import { AttachmentType, TreatmentStatus } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Ngày không hợp lệ");

export const RecordIdParams = z.object({ treatmentRecordId: z.string().uuid() }).openapi("RecordIdParams");
export const ItemIdParams = RecordIdParams.extend({ treatmentItemId: z.string().uuid() }).openapi("ItemIdParams");
export const PrescriptionIdParams = RecordIdParams.extend({ prescriptionId: z.string().uuid() }).openapi("PrescriptionIdParams");
export const AttachmentIdParams = z.object({ attachmentId: z.string().uuid() }).openapi("AttachmentIdParams");

export const CreateRecordBody = z.object({
    patientId: z.string().uuid(),
    dentistId: z.string().uuid().optional(),
    appointmentId: z.string().uuid().optional(),
    diagnosis: z.string().trim().max(2000).optional(),
    treatmentPlan: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(2000).optional(),
    treatedAt: z.coerce.date().optional(),
}).openapi("CreateRecordBody");

export const UpdateRecordBody = z.object({
    diagnosis: z.string().trim().max(2000).nullish(),
    treatmentPlan: z.string().trim().max(2000).nullish(),
    note: z.string().trim().max(2000).nullish(),
    treatedAt: z.coerce.date().optional(),
}).refine((v) => Object.keys(v).length > 0, "Không có gì để cập nhật").openapi("UpdateRecordBody");

export const AddItemBody = z.object({
    serviceId: z.string().uuid(),
    quantity: z.number().int().positive().max(100).default(1),
}).openapi("AddItemBody");

export const AddPrescriptionBody = z.object({
    medicineId: z.string().uuid(),
    quantity: z.number().int().positive().max(1000),
    dosage: z.string().trim().min(1, "Thiếu liều dùng").max(200),
    instruction: z.string().trim().max(500).optional(),
    confirmAllergy: z.boolean().default(false),
}).openapi("AddPrescriptionBody");

export const VoidBody = z.object({ reason: z.string().trim().min(2).max(500) }).openapi("VoidBody");
export const UploadAttachmentBody = z.object({ type: z.nativeEnum(AttachmentType) }).openapi("UploadAttachmentBody");

export const ListRecordsQuery = PaginationQuery.extend({
    search: z.string().trim().max(100).optional(),
    patientId: z.string().uuid().optional(),
    dentistId: z.string().uuid().optional(),
    status: z.nativeEnum(TreatmentStatus).optional(),
    from: isoDate.optional(),
    to: isoDate.optional(),
    withoutInvoice: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
}).openapi("ListRecordsQuery");


const ItemOut = z.object({
    treatmentItemId: z.string().uuid(), serviceId: z.string().uuid(),
    serviceName: z.string(), serviceCode: z.string(), quantity: z.number(),
    unitPrice: z.number(), commissionRate: z.number(),
});
const PrescriptionOut = z.object({
    prescriptionId: z.string().uuid(), medicineId: z.string().uuid(),
    medicineName: z.string(), medicineCode: z.string(), quantity: z.number(),
    unitPrice: z.number(), dosage: z.string(), instruction: z.string().nullable(),
});
const AttachmentOut = z.object({
    attachmentId: z.string().uuid(), type: z.nativeEnum(AttachmentType),
    fileName: z.string(), uploadedAt: z.date(),
});
const RecordDetail = z.object({
    treatmentRecordId: z.string().uuid(), status: z.nativeEnum(TreatmentStatus),
    patient: z.object({ patientId: z.string().uuid(), patientCode: z.string(), fullName: z.string(), allergy: z.string().nullable() }),
    dentist: z.object({ staffId: z.string().uuid(), fullName: z.string() }),
    appointmentId: z.string().uuid().nullable(),
    diagnosis: z.string().nullable(), treatmentPlan: z.string().nullable(), note: z.string().nullable(),
    treatedAt: z.date(), createdAt: z.date(),
    items: z.array(ItemOut), prescriptions: z.array(PrescriptionOut), attachments: z.array(AttachmentOut),
}).openapi("RecordDetail");
const RecordListItem = z.object({
    treatmentRecordId: z.string().uuid(), status: z.nativeEnum(TreatmentStatus),
    patientName: z.string(), patientCode: z.string(), patientPhone: z.string().nullable(),
    dentistName: z.string(), diagnosis: z.string().nullable(), treatedAt: z.date(),
}).openapi("RecordListItem");

export const RecordResponse = envelope(RecordDetail, "RecordResponse");
export const RecordsResponse = pagedEnvelope(RecordListItem, "RecordsResponse");
export const AttachmentUrlResponse = envelope(z.object({ url: z.string(), expiresIn: z.number() }), "AttachmentUrlResponse");

export type RecordIdParams = z.infer<typeof RecordIdParams>;
export type ItemIdParams = z.infer<typeof ItemIdParams>;
export type PrescriptionIdParams = z.infer<typeof PrescriptionIdParams>;
export type AttachmentIdParams = z.infer<typeof AttachmentIdParams>;
export type CreateRecordBody = z.infer<typeof CreateRecordBody>;
export type UpdateRecordBody = z.infer<typeof UpdateRecordBody>;
export type AddItemBody = z.infer<typeof AddItemBody>;
export type AddPrescriptionBody = z.infer<typeof AddPrescriptionBody>;
export type VoidBody = z.infer<typeof VoidBody>;
export type UploadAttachmentBody = z.infer<typeof UploadAttachmentBody>;
export type ListRecordsQuery = z.infer<typeof ListRecordsQuery>;
