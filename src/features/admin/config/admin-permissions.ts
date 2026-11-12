/**
 * Mirror of server admin-permissions — keep in sync with
 * server/src/modules/admin/admin-permissions.ts
 */

export const FULL_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;

export const SCOPED_ADMIN_ROLES = ["ADMIN_BLOG", "ADMIN_LISTINGS", "ADMIN_SUPPLY"] as const;

export const ADMIN_PANEL_ROLES = [...FULL_ADMIN_ROLES, ...SCOPED_ADMIN_ROLES] as const;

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

/** Full admin ops except user/role management — reserved for SUPER_ADMIN. */
const ADMIN_PERMISSIONS: readonly AdminPermission[] = ALL_PERMISSIONS.filter(
  (permission) => permission !== "users",
);

export const ROLE_PERMISSIONS: Record<AdminPanelRole, readonly AdminPermission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: ADMIN_PERMISSIONS,
  ADMIN_BLOG: ["dashboard", "articles", "podcast-groups", "tags"],
  ADMIN_LISTINGS: [
    "dashboard",
    "classified-listings",
    "owner-products",
    "promotions",
    "promotion-style-badges",
    "categories",
  ],
  ADMIN_SUPPLY: [
    "dashboard",
    "businesses",
    "business-applications",
    "product-supply",
    "inputs-supply",
    "equipment-supply",
    "supplier-trust-verifications",
    "service-profiles",
    "service-applications",
    "service-providers",
    "service-trust-verifications",
  ],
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
  { prefix: "/admin/videos", permission: "videos" },
  { prefix: "/admin/events", permission: "events" },
  { prefix: "/admin/sms-broadcast", permission: "sms-broadcast" },
  { prefix: "/admin/web-push", permission: "web-push" },
  { prefix: "/admin/users", permission: "users" },
  { prefix: "/admin/blocked-phones", permission: "blocked-phones" },
  { prefix: "/admin/crm", permission: "crm" },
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

export const permissionsForRole = (role?: string | null): readonly AdminPermission[] => {
  if (!isAdminPanelRole(role)) return [];
  return ROLE_PERMISSIONS[role];
};

export const roleHasPermission = (
  role: string | null | undefined,
  permission: AdminPermission,
): boolean => permissionsForRole(role).includes(permission);

export const permissionForAdminPath = (pathname: string): AdminPermission | null => {
  const path = pathname.split("?")[0] || pathname;
  const match = ADMIN_PATH_PERMISSIONS.find(
    (entry) => path === entry.prefix || path.startsWith(`${entry.prefix}/`),
  );
  return match?.permission ?? null;
};

export const canAccessAdminPath = (pathname: string, role?: string | null): boolean => {
  const permission = permissionForAdminPath(pathname);
  if (!permission) return isAdminPanelRole(role);
  return roleHasPermission(role, permission);
};

export const firstAllowedAdminPath = (role?: string | null): string => {
  const permissions = new Set(permissionsForRole(role));
  if (permissions.has("dashboard")) return "/admin";
  for (const entry of ADMIN_PATH_PERMISSIONS) {
    if (entry.prefix !== "/admin" && permissions.has(entry.permission)) {
      return entry.prefix;
    }
  }
  return "/";
};
