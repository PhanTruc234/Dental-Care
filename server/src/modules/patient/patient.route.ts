import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./patient.controller.js";
import {
    CreatePatientBody, DuplicatesQuery, ListPatientsQuery, PatientIdParams, UpdatePatientBody,
} from "./patient.schema.js";

const router = Router();
router.use(verifyUser);
const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);
const frontDesk = requireRole(Role.ADMIN, Role.RECEPTIONIST);
const clinical = requireRole(Role.ADMIN, Role.RECEPTIONIST, Role.DENTIST);

router.get("/", anyStaff, validate({ query: ListPatientsQuery }), ctrl.listPatients);
router.get("/duplicates", anyStaff, validate({ query: DuplicatesQuery }), ctrl.checkDuplicates);
router.get("/:patientId", anyStaff, validate({ params: PatientIdParams }), ctrl.getPatient);

router.post("/", frontDesk, validate({ body: CreatePatientBody }), ctrl.createPatient);
router.patch("/:patientId", clinical,
    validate({ params: PatientIdParams, body: UpdatePatientBody }), ctrl.updatePatient);
router.delete("/:patientId", requireRole(Role.ADMIN),
    validate({ params: PatientIdParams }), ctrl.deletePatient);
router.post("/:patientId/restore", requireRole(Role.ADMIN),
    validate({ params: PatientIdParams }), ctrl.restorePatient);

export default router;