export const bookingKeys = {
  all: ['public-booking'] as const,
  dentists: () => [...bookingKeys.all, 'dentists'] as const,
  slots: (dentistId: string, date: string) =>
    [...bookingKeys.all, 'slots', dentistId, date] as const,
}
