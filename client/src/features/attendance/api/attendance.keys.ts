import type { AttendanceListParams, MyAttendanceParams } from "../types";

export const attendanceKeys = {
    all: ['attendance'] as const,
    today: () => [...attendanceKeys.all, 'today'] as const,
    mine: (params: MyAttendanceParams) => [...attendanceKeys.all, 'mine', params] as const,
    list: (params: AttendanceListParams) => [...attendanceKeys.all, 'list', params] as const,
    qr: () => [...attendanceKeys.all, 'qr'] as const,
}