import { useQuery } from '@tanstack/react-query'
import { getMyTodayAttendance } from '../api/attendance.api'
import { attendanceKeys } from '../api/attendance.keys'

export const useMyTodayAttendance = () =>
  useQuery({
    queryKey: attendanceKeys.today(),
    queryFn: getMyTodayAttendance,
    refetchInterval: 60_000,
  })
