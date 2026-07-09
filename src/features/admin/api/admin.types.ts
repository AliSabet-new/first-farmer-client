export type ApiStatus = "success" | "error";

export type ApiResponse<T> = {
  status: ApiStatus;
  message: string;
  data: T;
};

export type ApiPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PaginatedPayload<T> = {
  data: T[];
  pagination: ApiPagination;
};

export type PaginatedResponse<T> = ApiResponse<PaginatedPayload<T>>;

export type AdminListParams = {
  page?: number;
  limit?: number;
  search?: string;
  [key: string]: string | number | boolean | undefined;
};

export type AdminStatus = "ACTIVE" | "INACTIVE" | string;
export type AdminApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | string;

export type AdminListItemBase = {
  id?: number;
  publicId?: string;
  title?: string | null;
  name?: string | null;
  status?: AdminStatus;
  approvalStatus?: AdminApprovalStatus;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  [key: string]: unknown;
};

export type AdminVideoStatus = "pending_upload" | "uploading" | "converting" | "ready" | "failed";
