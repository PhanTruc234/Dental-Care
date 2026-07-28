import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { created, ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import { BadRequestError } from "../../shared/utils/AppError.js";
import type {
    AddItemBody, AddPrescriptionBody, AttachmentIdParams, CreateRecordBody, ItemIdParams,
    ListRecordsQuery, PrescriptionIdParams, RecordIdParams, UpdateRecordBody, UploadAttachmentBody, VoidBody,
} from "./treatment.schema.js";
import * as svc from "./treatment.service.js";

export const createRecord = handleAsync(async (req: Request<unknown, unknown, CreateRecordBody>, res: Response) => {
    const { message, record } = await svc.createRecord(req.user!.id, req.body, requestContext(req));
    created(res, record, message);
});
export const listRecords = handleAsync(async (req: Request<unknown, unknown, unknown, ListRecordsQuery>, res: Response) => {
    ok(res, await svc.listRecords(req.query));
});
export const getRecord = handleAsync(async (req: Request<RecordIdParams>, res: Response) => {
    ok(res, await svc.getRecord(req.params));
});
export const updateRecord = handleAsync(async (req: Request<RecordIdParams, unknown, UpdateRecordBody>, res: Response) => {
    const { message, record } = await svc.updateRecord(req.user!.id, req.params, req.body);
    ok(res, record, message);
});
export const addTreatmentItem = handleAsync(async (req: Request<RecordIdParams, unknown, AddItemBody>, res: Response) => {
    const { message, record } = await svc.addTreatmentItem(req.user!.id, req.params, req.body);
    ok(res, record, message);
});
export const removeItem = handleAsync(async (req: Request<ItemIdParams>, res: Response) => {
    const { message, record } = await svc.removeItem(req.user!.id, req.params);
    ok(res, record, message);
});
export const addPrescription = handleAsync(async (req: Request<RecordIdParams, unknown, AddPrescriptionBody>, res: Response) => {
    const { message, record } = await svc.addPrescription(req.user!.id, req.params, req.body, requestContext(req));
    ok(res, record, message);
});
export const removePrescription = handleAsync(async (req: Request<PrescriptionIdParams>, res: Response) => {
    const { message, record } = await svc.removePrescription(req.user!.id, req.params);
    ok(res, record, message);
});
export const finalizeRecord = handleAsync(async (req: Request<RecordIdParams>, res: Response) => {
    const { message, record } = await svc.finalizeRecord(req.user!.id, req.params, requestContext(req));
    ok(res, record, message);
});
export const voidRecord = handleAsync(async (req: Request<RecordIdParams, unknown, VoidBody>, res: Response) => {
    const { message, record } = await svc.voidRecord(req.user!.id, req.params, req.body, requestContext(req));
    ok(res, record, message);
});
export const uploadAttachment = handleAsync(async (req: Request<RecordIdParams, unknown, UploadAttachmentBody>, res: Response) => {
    if (!req.file) throw new BadRequestError("Thiếu tệp đính kèm (field 'file')");
    const { message, attachment } = await svc.uploadAttachment(req.user!.id, req.params, req.body, req.file, requestContext(req));
    created(res, attachment, message);
});
export const getAttachmentUrl = handleAsync(async (req: Request<AttachmentIdParams>, res: Response) => {
    ok(res, await svc.getAttachmentUrl(req.user!.id, req.params));
});
export const deleteAttachment = handleAsync(async (req: Request<AttachmentIdParams>, res: Response) => {
    const { message } = await svc.deleteAttachment(req.user!.id, req.params);
    ok(res, undefined, message);
});