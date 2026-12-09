export interface PaginateDto {
  page: number;
  limit: number;
}

export interface PaginatedGroups<T> {
  groups: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
