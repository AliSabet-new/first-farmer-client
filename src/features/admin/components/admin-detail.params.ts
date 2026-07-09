import { createParser } from "nuqs";

export const ADMIN_DETAIL_PARAM = "detail";

export type AdminDetailValue =
  | { mode: "create" }
  | { mode: "edit"; id: number };

export const adminDetailParser = createParser({
  parse(value) {
    if (value === "new") return { mode: "create" as const };
    const id = Number.parseInt(value, 10);
    if (Number.isFinite(id) && id > 0) return { mode: "edit" as const, id };
    return null;
  },
  serialize(value) {
    if (!value) return "";
    if (value.mode === "create") return "new";
    return String(value.id);
  },
});
