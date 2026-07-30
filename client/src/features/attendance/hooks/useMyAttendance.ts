import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listMyAttendance } from '../api/attendance.api'
import { attendanceKeys } from '../api/attendance.keys'
import type { MyAttendanceParams } from '../types'

export const useMyAttendance = (params: MyAttendanceParams) =>
  useQuery({
    queryKey: attendanceKeys.mine(params),
    queryFn: () => listMyAttendance(params),
    placeholderData: keepPreviousData,
  })
