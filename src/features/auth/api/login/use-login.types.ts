export interface LoginRequest {
  phone: string;
  intent?: string;
}

export interface LoginResponse {
  status: "success" | "error";
  message: string;
  data: {
    token: string;
  } | null;
}
