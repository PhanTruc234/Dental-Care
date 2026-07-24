import { Gender } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";

const phone = z.string().trim().regex(/^0\d{9}$/, "Số điện thoại không hợp lệ");
const citizenId = z.string().trim().regex(/^\d{12}$/, "CCCD phải 12 chữ số");
const dob = z.coerce.date().refine((d) => d <= new Date(), "Ngày sinh không hợp lệ");

export const PatientIdParams = z.object({
    patientId: z.string().uuid("patientId không hợp lệ"),
}).openapi("PatientIdParams");

export const CreatePatientBody = z.object({
    fullName: z.string().trim().min(2, "Tên tối thiểu 2 ký tự").max(200)
        .openapi({ example: "Nguyễn Thị Hoa" }),
    phone: phone.optional(),
    citizenId: citizenId.optional(),
    gender: z.nativeEnum(Gender).optional(),
    dob: dob.optional(),
    address: z.string().trim().max(300).optional(),
    allergy: z.string().trim().max(1000).optional(),
    note: z.string().trim().max(1000).optional(),
    confirmDuplicate: z.boolean().default(false),
}).openapi("CreatePatientBody");

export const UpdatePatientBody = z.object({
    fullName: z.string().trim().min(2).max(200).optional(),
    phone: phone.nullish(),
    citizenId: citizenId.nullish(),
    gender: z.nativeEnum(Gender).optional(),
    dob: dob.nullish(),
    address: z.string().trim().max(300).nullish(),
    allergy: z.string().trim().max(1000).nullish(),
    note: z.string().trim().max(1000).nullish(),
}).refine((v) => Object.keys(v).length > 0, "Không có trường nào để cập nhật")
    .openapi("UpdatePatientBody");

export const ListPatientsQuery = PaginationQuery.extend({
    search: z.string().trim().min(1).max(100).optional()
        .openapi({ description: "Tìm theo tên, SĐT, mã bệnh nhân hoặc CCCD" }),
    gender: z.nativeEnum(Gender).optional(),
    includeDeleted: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
}).openapi("ListPatientsQuery");
export const DuplicatesQuery = z.object({
    phone: phone.optional(),
    citizenId: citizenId.optional(),
    fullName: z.string().trim().min(2).max(200).optional(),
}).refine((v) => v.phone || v.citizenId || v.fullName, "Cần ít nhất một tiêu chí tra trùng")
    .openapi("DuplicatesQuery");
const PatientCandidate = z.object({
    patientId: z.string().uuid(),
    patientCode: z.string(),
    fullName: z.string(),
    phone: z.string().nullable(),
    dob: z.date().nullable(),
    gender: z.nativeEnum(Gender),
}).openapi("PatientCandidate");

const PatientListItem = PatientCandidate.extend({
    hasAccount: z.boolean(),
    createdAt: z.date(),
    deletedAt: z.date().nullable(),
}).openapi("PatientListItem");

const PatientDetail = PatientListItem.extend({
    citizenId: z.string().nullable(),
    address: z.string().nullable(),
    allergy: z.string().nullable(),
    note: z.string().nullable(),
    updatedAt: z.date(),
    // Thống kê lịch hẹn - cảnh báo bệnh nhân hay bỏ hẹn ở màn đặt lịch.
    noShowCount: z.number().openapi({ example: 2 }),
    totalAppointments: z.number().openapi({ example: 8 }),
}).openapi("PatientDetail");

export const PatientListResponse = pagedEnvelope(PatientListItem, "PatientListResponse");
export const PatientResponse = envelope(PatientDetail, "PatientResponse");
export const DuplicatesResponse = envelope(z.array(PatientCandidate), "DuplicatesResponse");

export type PatientIdParams = z.infer<typeof PatientIdParams>;
export type CreatePatientBody = z.infer<typeof CreatePatientBody>;
export type UpdatePatientBody = z.infer<typeof UpdatePatientBody>;
export type ListPatientsQuery = z.infer<typeof ListPatientsQuery>;
export type DuplicatesQuery = z.infer<typeof DuplicatesQuery>;