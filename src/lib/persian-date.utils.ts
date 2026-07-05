const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

const jalaliMonthLength = (year: number, month: number) => {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return isJalaliLeapYear(year) ? 30 : 29;
};

export const isJalaliLeapYear = (year: number) => {
  const mod = year % 33;
  return [1, 5, 9, 13, 17, 22, 26, 30].includes(mod);
};

export const gregorianToJalali = (date: Date) => {
  const gYear = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  const gDaysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isLeap = (year: number) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

  let gy = gYear;
  let jy = gy > 1600 ? 979 : 0;
  gy -= gy > 1600 ? 1600 : 621;
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd;

  for (let index = 1; index < gm; index += 1) {
    days += gDaysInMonth[index] ?? 0;
  }

  if (gm > 2 && isLeap(gYear)) days += 1;

  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  let jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  let jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);

  if (jd === 0) {
    jm -= 1;
    jd = jalaliMonthLength(jy, jm);
  }

  return { year: jy, month: jm, day: jd };
};

export const jalaliToGregorian = (year: number, month: number, day: number) => {
  let jy = year - 979;
  let jm = month - 1;
  let jd = day - 1;

  let jDayNo =
    365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4);

  for (let index = 0; index < jm; index += 1) {
    jDayNo += jalaliMonthLength(year, index + 1);
  }

  jDayNo += jd;

  let gDayNo = jDayNo + 79;

  let gy = 1600 + 400 * Math.floor(gDayNo / 146097);
  gDayNo %= 146097;

  let leap = true;
  if (gDayNo >= 36525) {
    gDayNo -= 1;
    gy += 100 * Math.floor(gDayNo / 36524);
    gDayNo %= 36524;
    if (gDayNo >= 365) gDayNo += 1;
    else leap = false;
  }

  gy += 4 * Math.floor(gDayNo / 1461);
  gDayNo %= 1461;

  if (gDayNo >= 366) {
    leap = false;
    gDayNo -= 1;
    gy += Math.floor(gDayNo / 365);
    gDayNo %= 365;
  }

  const salA = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;

  for (gm = 1; gm <= 12 && gDayNo >= (salA[gm] ?? 0); gm += 1) {
    gDayNo -= salA[gm] ?? 0;
  }

  const gd = gDayNo + 1;

  return new Date(gy, gm - 1, gd, 12, 0, 0, 0);
};

export const isoFromJalali = (year: number, month: number, day: number) => {
  const date = jalaliToGregorian(year, month, day);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const parseIsoDate = (value?: string) => {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, 12, 0, 0, 0);
};

export const formatJalaliLabel = (iso?: string) => {
  const date = parseIsoDate(iso);
  if (!date) return null;

  const { year, month, day } = gregorianToJalali(date);
  return `${day.toLocaleString("fa-IR")} ${PERSIAN_MONTHS[month - 1]} ${year.toLocaleString("fa-IR")}`;
};

export const getJalaliToday = () => gregorianToJalali(new Date());

export const getJalaliYearOptions = (padding = 2) => {
  const current = getJalaliToday().year;
  return Array.from({ length: padding * 2 + 1 }, (_, index) => current - padding + index);
};

export { PERSIAN_MONTHS, jalaliMonthLength };
