import { Router } from "express";
import multer from "multer";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./treatment.controller.js";
import {
    AddItemBody, AddPrescriptionBody, AttachmentIdParams, CreateRecordBody, ItemIdParams,
    ListRecordsQuery, PrescriptionIdParams, RecordIdParams, UpdateRecordBody, UploadAttachmentBody, VoidBody,
} from "./treatment.schema.js";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const ok = ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.mimetype);
        if (ok) {
            cb(null, true);
        } else {
            cb(new Error("Chỉ nhận ảnh (JPEG/PNG/WebP) hoặc PDF"));
        }
    },
});

const router = Router();
router.use(verifyUser);
const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);
const dentistWrite = requireRole(Role.ADMIN, Role.DENTIST);
const uploader = requireRole(Role.ADMIN, Role.DENTIST, Role.ASSISTANT);

router.get("/attachments/:attachmentId/url", anyStaff, validate({ params: AttachmentIdParams }), ctrl.getAttachmentUrl);
router.delete("/attachments/:attachmentId", requireRole(Role.ADMIN), validate({ params: AttachmentIdParams }), ctrl.deleteAttachment);

router.get("/", anyStaff, validate({ query: ListRecordsQuery }), ctrl.listRecords);
router.post("/", dentistWrite, validate({ body: CreateRecordBody }), ctrl.createRecord);
router.get("/:treatmentRecordId", anyStaff, validate({ params: RecordIdParams }), ctrl.getRecord);
router.patch("/:treatmentRecordId", dentistWrite, validate({ params: RecordIdParams, body: UpdateRecordBody }), ctrl.updateRecord);

router.post("/:treatmentRecordId/items", dentistWrite, validate({ params: RecordIdParams, body: AddItemBody }), ctrl.addTreatmentItem);
router.delete("/:treatmentRecordId/items/:treatmentItemId", dentistWrite, validate({ params: ItemIdParams }), ctrl.removeItem);
router.post("/:treatmentRecordId/prescriptions", dentistWrite, validate({ params: RecordIdParams, body: AddPrescriptionBody }), ctrl.addPrescription);
router.delete("/:treatmentRecordId/prescriptions/:prescriptionId", dentistWrite, validate({ params: PrescriptionIdParams }), ctrl.removePrescription);

router.post("/:treatmentRecordId/finalize", dentistWrite, validate({ params: RecordIdParams }), ctrl.finalizeRecord);
router.post("/:treatmentRecordId/void", requireRole(Role.ADMIN), validate({ params: RecordIdParams, body: VoidBody }), ctrl.voidRecord);

router.post("/:treatmentRecordId/attachments", uploader, upload.single("file"), validate({ params: RecordIdParams, body: UploadAttachmentBody }), ctrl.uploadAttachment);

export default router;