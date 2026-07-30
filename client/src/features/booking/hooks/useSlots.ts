import { useQuery } from '@tanstack/react-query'
import { getSlots } from '../api/booking.api'
import { bookingKeys } from '../api/booking.keys'

export const useSlots = (dentistId: string, date: string) =>
  useQuery({
    queryKey: bookingKeys.slots(dentistId, date),
    queryFn: () => getSlots(dentistId, date),
    enabled: !!dentistId && !!date,
  })
