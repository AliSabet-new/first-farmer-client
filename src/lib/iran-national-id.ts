/** Iranian national ID (کد ملی) — 10 digits with checksum. */
export const isValidIranianNationalId = (code: string): boolean => {
  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;
  const check = Number(code[9]);
  const sum = [...code.slice(0, 9)].reduce(
    (acc, digit, index) => acc + Number(digit) * (10 - index),
    0,
  );
  const remainder = sum % 11;
  return remainder < 2 ? check === remainder : check === 11 - remainder;
};

export const nationalIdLiveMessage = (raw: string): string | null => {
  const code = raw.trim();
  if (!code) return null;
  if (!/^\d+$/.test(code)) return "کد ملی فقط باید شامل رقم باشد";
  if (code.length < 10) return "کد ملی باید ۱۰ رقم باشد";
  if (code.length > 10) return "کد ملی نباید بیشتر از ۱۰ رقم باشد";
  if (!isValidIranianNationalId(code)) return "کد ملی نامعتبر است";
  return null;
};
