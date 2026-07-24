import { Prisma } from "../../generated/prisma/client.js";
export const nextPatientCode = async (tx: Prisma.TransactionClient) => {
    const last = await tx.patient.findFirst({
        orderBy: { patientCode: "desc" },
        select: { patientCode: true },
    });
    const n = last ? Number(last.patientCode.replace(/\D/g, "")) : 0;
    return `BN${String(n + 1).padStart(6, "0")}`;
};