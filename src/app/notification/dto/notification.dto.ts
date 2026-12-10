export interface PaginateDto {
  page?: number;
  limit?: number;
}

export interface PaginatedNotifications<T> {
  notifications: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
