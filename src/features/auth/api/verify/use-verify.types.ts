export interface VerifyRequest {
  otpCode: string;
  otpSession: string;
}

export interface VerifyResponse {
  status: "success" | "error";
  message: string;
  data: {
    intent: string | null;
    meta?: Record<string, string> | null;
  } | null;
}
