import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checkAttendance } from '../api/attendance.api'
import { attendanceKeys } from '../api/attendance.keys'
import type { AttendanceError, CheckAttendanceResult } from '../types'

export const useCheckAttendance = () => {
  const queryClient = useQueryClient()

  return useMutation<CheckAttendanceResult, AttendanceError, string>({
    mutationFn: checkAttendance,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  })
}
