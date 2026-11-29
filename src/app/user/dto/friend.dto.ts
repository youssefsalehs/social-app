export interface PaginateDto {
  page: number;
  limit: number;
}

export interface PaginatedFriends<T> {
  friends: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
