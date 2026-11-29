export interface PaginateDto {
  page: number;
  limit: number;
}

export interface PaginatedRequests<T> {
  requests: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
