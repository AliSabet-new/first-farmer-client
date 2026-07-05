import * as z from "zod";

export const otpVerifySchema = z.object({
  otp: z
    .string()
    .length(6, "کد تایید باید 6 رقم باشد")
    .regex(/^\d{6}$/, "فقط اعداد مجاز است"),
});

export type OtpVerifyFormValues = z.infer<typeof otpVerifySchema>;
