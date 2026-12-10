export interface PaginateDto {
  page?: number;
  limit?: number;
}

export interface PaginatedData<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
