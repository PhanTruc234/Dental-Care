import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { created, ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import type {
    CreatePatientBody, DuplicatesQuery, ListPatientsQuery, PatientIdParams, UpdatePatientBody,
} from "./patient.schema.js";
import * as svc from "./patient.service.js";

export const listPatients = handleAsync(
    async (req: Request<unknown, unknown, unknown, ListPatientsQuery>, res: Response) => {
        ok(res, await svc.listPatients(req.query));
    },
);

export const checkDuplicates = handleAsync(
    async (req: Request<unknown, unknown, unknown, DuplicatesQuery>, res: Response) => {
        ok(res, await svc.checkDuplicates(req.query));
    },
);

export const getPatient = handleAsync(
    async (req: Request<PatientIdParams>, res: Response) => {
        ok(res, await svc.getPatient(req.params));
    },
);

export const createPatient = handleAsync(
    async (req: Request<unknown, unknown, CreatePatientBody>, res: Response) => {
        const { message, patient } = await svc.createPatient(req.user!.id, req.body, requestContext(req));
        created(res, patient, message);
    },
);

export const updatePatient = handleAsync(
    async (req: Request<PatientIdParams, unknown, UpdatePatientBody>, res: Response) => {
        const { message, patient } = await svc.updatePatient(req.user!.id, req.params, req.body, requestContext(req));
        ok(res, patient, message);
    },
);

export const deletePatient = handleAsync(
    async (req: Request<PatientIdParams>, res: Response) => {
        const { message } = await svc.deletePatient(req.user!.id, req.params, requestContext(req));
        ok(res, undefined, message);
    },
);

export const restorePatient = handleAsync(
    async (req: Request<PatientIdParams>, res: Response) => {
        const { message, patient } = await svc.restorePatient(req.user!.id, req.params, requestContext(req));
        ok(res, patient, message);
    },
);