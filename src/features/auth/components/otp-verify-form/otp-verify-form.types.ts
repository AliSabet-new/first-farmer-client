import type { OtpVerifyFormValues } from "@/features/auth/components/otp-verify-form/schema";

export interface OtpVerifyFormProps {
  className?: string;
  onSubmit: (values: OtpVerifyFormValues) => void;
  disabled?: boolean;
  defaultValues?: Partial<OtpVerifyFormValues>;
  onEditPhone?: () => void;
  onResendCode?: () => void;
  phone?: string;
}
