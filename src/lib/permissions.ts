export const ROLES = ["OWNER", "MANAGER", "STAFF"] as const;
export type Role = (typeof ROLES)[number];

export const roleLabels: Record<Role, string> = { OWNER: "المالكة", MANAGER: "مديرة", STAFF: "موظفة" };

/**
 * What each role may do. Owners can do everything; managers run the store but
 * cannot manage staff accounts or store-wide settings; staff handle orders.
 */
export const permissions = {
  "dashboard.view": ["OWNER", "MANAGER", "STAFF"],
  "orders.view": ["OWNER", "MANAGER", "STAFF"],
  "orders.update": ["OWNER", "MANAGER", "STAFF"],
  "orders.editCustomer": ["OWNER", "MANAGER"],
  "orders.export": ["OWNER", "MANAGER"],
  "customers.view": ["OWNER", "MANAGER", "STAFF"],
  "products.manage": ["OWNER", "MANAGER"],
  "categories.manage": ["OWNER", "MANAGER"],
  "inventory.view": ["OWNER", "MANAGER", "STAFF"],
  "inventory.adjust": ["OWNER", "MANAGER"],
  "marketing.manage": ["OWNER", "MANAGER"],
  "settings.manage": ["OWNER"],
  "users.manage": ["OWNER"],
} as const satisfies Record<string, readonly Role[]>;
export type Permission = keyof typeof permissions;

export function can(role: string, p: Permission) {
  return (permissions[p] as readonly string[]).includes(role);
}
