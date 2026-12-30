/**
 * Mirror of server admin-permissions — keep in sync with
 * server/src/modules/admin/admin-permissions.ts
 * STAFF grants come from profile.permissions (DB), not ROLE_PERMISSIONS.
 */

export const FULL_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;

export const ADMIN_PANEL_ROLES = ["SUPER_ADMIN", "ADMIN", "STAFF"] as const;

export type AdminPanelRole = (typeof ADMIN_PANEL_ROLES)[number];

export type AdminPermission =
  | "dashboard"
  | "notifications"
  | "users"
  | "blocked-phones"
  | "crm"
  | "classified-listings"
  | "owner-products"
  | "sms-broadcast"
  | "web-push"
  | "events"
  | "articles"
  | "categories"
  | "reports"
  | "reviews"
  | "tickets"
  | "platform-settings"
  | "billing"
  | "market-prices"
  | "videos"
  | "tags"
  | "podcast-groups"
  | "promotions"
  | "promotion-style-badges"
  | "business-applications"
  | "service-applications"
  | "businesses"
  | "service-profiles"
  | "product-supply"
  | "inputs-supply"
  | "equipment-supply"
  | "service-providers"
  | "supplier-trust-verifications"
  | "service-trust-verifications";

const ALL_PERMISSIONS: readonly AdminPermission[] = [
  "dashboard",
  "notifications",
  "users",
  "blocked-phones",
  "crm",
  "classified-listings",
  "owner-products",
  "sms-broadcast",
  "web-push",
  "events",
  "articles",
  "categories",
  "reports",
  "reviews",
  "tickets",
  "platform-settings",
  "billing",
  "market-prices",
  "videos",
  "tags",
  "podcast-groups",
  "promotions",
  "promotion-style-badges",
  "business-applications",
  "service-applications",
  "businesses",
  "service-profiles",
  "product-supply",
  "inputs-supply",
  "equipment-supply",
  "service-providers",
  "supplier-trust-verifications",
  "service-trust-verifications",
] as const;

const ADMIN_PERMISSIONS: readonly AdminPermission[] = ALL_PERMISSIONS.filter(
  (permission) => permission !== "users",
);

const PERMISSION_SET = new Set<string>(ALL_PERMISSIONS);

export const isAdminPermission = (value: string): value is AdminPermission => PERMISSION_SET.has(value);

export const resolveAdminPermissions = (
  role?: string | null,
  grantSlugs: readonly string[] = [],
): readonly AdminPermission[] => {
  if (role === "SUPER_ADMIN") return ALL_PERMISSIONS;
  if (role === "ADMIN") return ADMIN_PERMISSIONS;
  if (role === "STAFF") {
    const unique = new Set<AdminPermission>();
    for (const slug of grantSlugs) {
      if (isAdminPermission(slug) && slug !== "users") unique.add(slug);
    }
    return [...unique];
  }
  return [];
};

/** UI path prefix → permission (longest match wins). */
export const ADMIN_PATH_PERMISSIONS: Array<{ prefix: string; permission: AdminPermission }> = [
  { prefix: "/admin/promotions/records", permission: "promotions" },
  { prefix: "/admin/promotions", permission: "promotions" },
  { prefix: "/admin/promotion-style-badges", permission: "promotion-style-badges" },
  { prefix: "/admin/classified-listings", permission: "classified-listings" },
  { prefix: "/admin/owner-products", permission: "owner-products" },
  { prefix: "/admin/articles", permission: "articles" },
  { prefix: "/admin/podcast-groups", permission: "podcast-groups" },
  { prefix: "/admin/tags", permission: "tags" },
  { prefix: "/admin/categories", permission: "categories" },
  { prefix: "/admin/category-exports", permission: "classified-listings" },
  { prefix: "/admin/videos", permission: "videos" },
  { prefix: "/admin/events", permission: "events" },
  { prefix: "/admin/sms-broadcast", permission: "sms-broadcast" },
  { prefix: "/admin/web-push", permission: "web-push" },
  { prefix: "/admin/users", permission: "users" },
  { prefix: "/admin/blocked-phones", permission: "blocked-phones" },
  { prefix: "/admin/crm", permission: "crm" },
  { prefix: "/admin/user-reports", permission: "crm" },
  { prefix: "/admin/notifications", permission: "notifications" },
  { prefix: "/admin/reports", permission: "reports" },
  { prefix: "/admin/reviews", permission: "reviews" },
  { prefix: "/admin/tickets", permission: "tickets" },
  { prefix: "/admin/platform-settings", permission: "platform-settings" },
  { prefix: "/admin/billing", permission: "billing" },
  { prefix: "/admin/market-prices", permission: "market-prices" },
  { prefix: "/admin/businesses", permission: "businesses" },
  { prefix: "/admin/supplier-listings", permission: "product-supply" },
  { prefix: "/admin/supplier-applications", permission: "business-applications" },
  { prefix: "/admin/inputs-applications", permission: "business-applications" },
  { prefix: "/admin/equipment-applications", permission: "business-applications" },
  { prefix: "/admin/supplier-trust-verifications", permission: "supplier-trust-verifications" },
  { prefix: "/admin/identity-verifications", permission: "supplier-trust-verifications" },
  { prefix: "/admin/service-profiles", permission: "service-profiles" },
  { prefix: "/admin/service-applications", permission: "service-applications" },
  { prefix: "/admin/service-requests", permission: "service-providers" },
  { prefix: "/admin/service-trust-verifications", permission: "service-trust-verifications" },
  { prefix: "/admin/marketplace-requests", permission: "product-supply" },
  { prefix: "/admin/inputs-marketplace-requests", permission: "inputs-supply" },
  { prefix: "/admin/equipment-marketplace-requests", permission: "equipment-supply" },
  { prefix: "/admin/drone-applications", permission: "service-applications" },
  { prefix: "/admin/combine-applications", permission: "service-applications" },
  { prefix: "/admin/drone-businesses", permission: "service-profiles" },
  { prefix: "/admin/combine-businesses", permission: "service-profiles" },
  { prefix: "/admin/equipment", permission: "service-profiles" },
  { prefix: "/admin/support-login", permission: "users" },
  { prefix: "/admin", permission: "dashboard" },
];

export const isAdminPanelRole = (role?: string | null): role is AdminPanelRole =>
  Boolean(role && (ADMIN_PANEL_ROLES as readonly string[]).includes(role));

export const userHasPermission = (
  role: string | null | undefined,
  grantSlugs: readonly string[] | null | undefined,
  permission: AdminPermission,
): boolean => resolveAdminPermissions(role, grantSlugs ?? []).includes(permission);

/** @deprecated Prefer userHasPermission with profile.permissions. */
export const roleHasPermission = (
  role: string | null | undefined,
  permission: AdminPermission,
): boolean => userHasPermission(role, [], permission);

export const permissionForAdminPath = (pathname: string): AdminPermission | null => {
  const path = pathname.split("?")[0] || pathname;
  const match = ADMIN_PATH_PERMISSIONS.find(
    (entry) => path === entry.prefix || path.startsWith(`${entry.prefix}/`),
  );
  return match?.permission ?? null;
};

export const canAccessAdminPath = (
  pathname: string,
  role?: string | null,
  grantSlugs?: readonly string[] | null,
): boolean => {
  const path = pathname.split("?")[0] || pathname;
  if (path === "/admin/category-exports" || path.startsWith("/admin/category-exports/")) {
    return (
      userHasPermission(role, grantSlugs, "classified-listings") ||
      userHasPermission(role, grantSlugs, "owner-products")
    );
  }
  const permission = permissionForAdminPath(pathname);
  if (!permission) return isAdminPanelRole(role);
  return userHasPermission(role, grantSlugs, permission);
};

export const firstAllowedAdminPath = (
  role?: string | null,
  grantSlugs?: readonly string[] | null,
): string => {
  const permissions = new Set(resolveAdminPermissions(role, grantSlugs ?? []));
  if (permissions.has("dashboard")) return "/admin";
  for (const entry of ADMIN_PATH_PERMISSIONS) {
    if (entry.prefix !== "/admin" && permissions.has(entry.permission)) {
      return entry.prefix;
    }
  }
  return "/";
};
