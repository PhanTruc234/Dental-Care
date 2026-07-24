import { Shift } from "../../generated/prisma/enums.js";

// Giờ làm mỗi ca — CHỈNH theo giờ thực tế của phòng khám.
export const SHIFT_HOURS: Record<Shift, { start: string; end: string }> = {
    MORNING: { start: "08:00", end: "12:00" },
    AFTERNOON: { start: "13:30", end: "17:30" },
    EVENING: { start: "18:00", end: "21:00" },
};

// Múi giờ phòng khám (Việt Nam UTC+7). startTime/endTime lưu Timestamptz nên
// phải gắn offset TƯỜNG MINH — không để new Date() suy theo giờ server (UTC).
export const CLINIC_TZ_OFFSET = "+07:00";

// "2026-07-25" + ca -> cặp Date chính xác theo giờ phòng khám.
export const shiftTimes = (workDate: string, shift: Shift) => {
    const { start, end } = SHIFT_HOURS[shift];
    return {
        startTime: new Date(`${workDate}T${start}:00${CLINIC_TZ_OFFSET}`),
        endTime: new Date(`${workDate}T${end}:00${CLINIC_TZ_OFFSET}`),
    };
};

// @db.Date: dựng midnight UTC để phần ngày ổn định, không lệch do múi giờ.
export const toWorkDate = (workDate: string) => new Date(`${workDate}T00:00:00Z`);