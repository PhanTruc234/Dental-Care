import { Shift } from "../../generated/prisma/enums.js";

export const SHIFT_HOURS: Record<Shift, { start: string; end: string }> = {
    MORNING: { start: "08:00", end: "12:00" },
    AFTERNOON: { start: "13:30", end: "17:30" },
    EVENING: { start: "18:00", end: "21:00" },
};
export const CLINIC_TZ_OFFSET = "+07:00";
export const shiftTimes = (workDate: string, shift: Shift) => {
    const { start, end } = SHIFT_HOURS[shift];
    return {
        startTime: new Date(`${workDate}T${start}:00${CLINIC_TZ_OFFSET}`),
        endTime: new Date(`${workDate}T${end}:00${CLINIC_TZ_OFFSET}`),
    };
};

export const toWorkDate = (workDate: string) => new Date(`${workDate}T00:00:00Z`);