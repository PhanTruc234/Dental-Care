
export type Envelope<T> = { message: string; data: T }

export type Paged<T> = {
  items: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}
