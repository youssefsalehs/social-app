export interface PaginateDto {
  page: number;
  limit: number;
}

export interface PaginatedBlocks<T> {
  blocks: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
