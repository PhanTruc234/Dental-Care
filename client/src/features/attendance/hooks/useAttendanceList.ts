import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listAttendance } from '../api/attendance.api'
import { attendanceKeys } from '../api/attendance.keys'
import type { AttendanceListParams } from '../types'

export const useAttendanceList = (params: AttendanceListParams, enabled: boolean) =>
  useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: () => listAttendance(params),
    enabled,
    placeholderData: keepPreviousData,
  })
