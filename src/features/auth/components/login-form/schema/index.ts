import * as z from "zod";

export const loginSchema = z.object({
  phone: z
    .string({
      error: "شماره تلفن اجباری است",
    })
    .trim()
    .min(1, "شماره تلفن اجباری است")
    .transform((val) => {
      let cleaned = val.replace(/\s+/g, "");
      if (cleaned.startsWith("+98")) {
        cleaned = cleaned.slice(3);
      }
      if (!cleaned.startsWith("0")) {
        cleaned = `0${cleaned}`;
      }
      return cleaned;
    })
    .pipe(
      z
        .string()
        .regex(/^0\d{10,12}$/, "فرمت شماره تلفن معتبر نیست")
        .min(11, "شماره تلفن باید حداقل 11 رقم باشد")
        .max(13, "شماره تلفن نباید بیشتر از 13 رقم باشد"),
    ),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
