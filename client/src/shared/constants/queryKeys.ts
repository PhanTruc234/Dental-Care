
export const QK = {
  me: ['me'] as const,
  patients: (params?: unknown) => ['patients', params] as const,
  patient: (id: string) => ['patient', id] as const,
  appointments: (params?: unknown) => ['appointments', params] as const,
  invoices: (params?: unknown) => ['invoices', params] as const,
  invoice: (id: string) => ['invoice', id] as const,
  treatments: (params?: unknown) => ['treatments', params] as const,
  inventory: (params?: unknown) => ['inventory', params] as const,
}
