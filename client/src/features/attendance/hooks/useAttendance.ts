import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  checkAttendance,
  createAttendanceQrToken,
  getMyTodayAttendance,
  listAttendance,
  listMyAttendance,
} from '../api/attendance.api'
import type {
  AttendanceError,
  AttendanceListParams,
  CheckAttendanceResult,
  MyAttendanceParams,
} from '../types'

const attendanceKeys = {
  all: ['attendance'] as const,
  today: () => [...attendanceKeys.all, 'today'] as const,
  mine: (params: MyAttendanceParams) => [...attendanceKeys.all, 'mine', params] as const,
  list: (params: AttendanceListParams) => [...attendanceKeys.all, 'list', params] as const,
  qr: () => [...attendanceKeys.all, 'qr'] as const,
}

export const useAttendanceQr = (enabled: boolean) =>
  useQuery({
    queryKey: attendanceKeys.qr(),
    queryFn: createAttendanceQrToken,
    enabled,
    staleTime: 14 * 60_000,
    refetchOnWindowFocus: false,
  })

export const useMyTodayAttendance = () =>
  useQuery({
    queryKey: attendanceKeys.today(),
    queryFn: getMyTodayAttendance,
    refetchInterval: 60_000,
  })

export const useMyAttendance = (params: MyAttendanceParams) =>
  useQuery({
    queryKey: attendanceKeys.mine(params),
    queryFn: () => listMyAttendance(params),
    placeholderData: keepPreviousData,
  })

export const useAttendanceList = (params: AttendanceListParams, enabled: boolean) =>
  useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: () => listAttendance(params),
    enabled,
    placeholderData: keepPreviousData,
  })

export const useCheckAttendance = () => {
  const queryClient = useQueryClient()
  return useMutation<CheckAttendanceResult, AttendanceError, string>({
    mutationFn: checkAttendance,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  })
}
