import dayjs, { type Dayjs } from 'dayjs'

export const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export const mondayOf = (d: Dayjs) => d.subtract((d.day() + 6) % 7, 'day').startOf('day')

export const ymd = (d: Dayjs) => d.format('YYYY-MM-DD')

export const weekDays = (monday: Dayjs) => Array.from({ length: 7 }, (_, i) => monday.add(i, 'day'))

export const enumerateDates = (from: string, to: string) => {
  const res: string[] = []
  let d = dayjs(from)
  const end = dayjs(to)
  while (d.isBefore(end) || d.isSame(end, 'day')) {
    res.push(d.format('YYYY-MM-DD'))
    d = d.add(1, 'day')
    if (res.length >= 60) break
  }
  return res
}
