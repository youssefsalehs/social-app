import { IUser } from "../interface/user.interface";

export interface GetProfileDto {
  username: string;
  viewerId: string;
}
export interface UpdateProfileDto {
  userId: string;
  data: Partial<IUser>;
}
export interface ToggleVisibilityDto {
  userId: string;
  data?: {
    isPrivate?: boolean;
  };
}

export interface GetProfilesDto {
  q?: string;
  limit?: number;
  page?: number;
}
export interface PaginateDto {
  page?: number;
  limit?: number;
}

export interface PaginatedUsers<T> {
  users: Partial<T>[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
