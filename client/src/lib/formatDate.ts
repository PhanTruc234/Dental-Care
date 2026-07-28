import dayjs from 'dayjs'

export const formatDate = (d: string | Date) => dayjs(d).format('DD/MM/YYYY')
export const formatDateTime = (d: string | Date) => dayjs(d).format('DD/MM/YYYY HH:mm')
