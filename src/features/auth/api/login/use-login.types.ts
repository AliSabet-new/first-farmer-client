export interface LoginRequest {
  phone: string;
  intent?: string;
  meta?: Record<string, string>;
}

export interface LoginResponse {
  status: "success" | "error";
  message: string;
  data: {
    token: string;
  } | null;
}
