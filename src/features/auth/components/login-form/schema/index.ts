import * as z from "zod";

import { normalizeIranPhone } from "@/lib/phone";

export const loginSchema = z.object({
  phone: z
    .string({
      error: "شماره تلفن اجباری است",
    })
    .trim()
    .min(1, "شماره تلفن اجباری است")
    .transform(normalizeIranPhone)
    .pipe(
      z
        .string()
        .regex(/^0\d{10,12}$/, "فرمت شماره تلفن معتبر نیست")
        .min(11, "شماره تلفن باید حداقل 11 رقم باشد")
        .max(13, "شماره تلفن نباید بیشتر از 13 رقم باشد"),
    ),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
