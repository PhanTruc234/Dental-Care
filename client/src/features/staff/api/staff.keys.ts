import type { ListStaffParams } from "../types";

export const staffKeys = {
    all: ['staff'] as const,
    list: (params: ListStaffParams) => ['staff', 'list', params] as const,
    detail: (id: string) => ['staff', 'detail', id] as const,
}