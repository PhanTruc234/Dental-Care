import { useQuery } from '@tanstack/react-query'
import { createAttendanceQrToken } from '../api/attendance.api'
import { attendanceKeys } from '../api/attendance.keys'

export const useAttendanceQr = (enabled: boolean) =>
  useQuery({
    queryKey: attendanceKeys.qr(),
    queryFn: createAttendanceQrToken,
    enabled,
    staleTime: 14 * 60_000,
    refetchOnWindowFocus: false,
  })
