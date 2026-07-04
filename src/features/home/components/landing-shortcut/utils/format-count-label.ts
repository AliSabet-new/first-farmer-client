export const formatCountLabel = (n: number): string => {
  if (!Number.isFinite(n) || n < 0) n = 0;

  if (n >= 1_000_000) {
    const v = n / 1_000_000;
    const s =
      v >= 10
        ? Math.round(v).toLocaleString("fa-IR")
        : v.toLocaleString("fa-IR", {
            maximumFractionDigits: 1,
            minimumFractionDigits: Number.isInteger(v) ? 0 : 1,
          });
    return `${s}+ میلیون مورد`;
  }

  if (n >= 1_000) {
    const v = n / 1_000;
    const s =
      v >= 100
        ? Math.round(v).toLocaleString("fa-IR")
        : v.toLocaleString("fa-IR", {
            maximumFractionDigits: 1,
            minimumFractionDigits: Number.isInteger(v) ? 0 : 1,
          });
    return `${s}+ هزار مورد`;
  }

  if (n === 0) return "۰ مورد";

  return `${n.toLocaleString("fa-IR")}+ مورد`;
};
