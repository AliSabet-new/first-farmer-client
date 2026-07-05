import type { LoginFormValues } from "@/features/auth/components/login-form/schema";

export interface LoginFormProps {
  className?: string;
  onSubmit: (values: LoginFormValues) => void;
  disabled?: boolean;
  defaultValues?: Partial<LoginFormValues>;
}
