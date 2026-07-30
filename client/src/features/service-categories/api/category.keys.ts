export const categoryKeys = {
  all: ['service-categories'] as const,
  list: (search?: string) => [...categoryKeys.all, 'list', search ?? ''] as const,
}
