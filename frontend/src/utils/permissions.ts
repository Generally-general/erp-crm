export type Role =
  | "ADMIN"
  | "SALES"
  | "WAREHOUSE"
  | "ACCOUNTS";

export const permissions = {
  canManageCustomers: (role: Role) =>
    ["ADMIN", "SALES"].includes(role),

  canManageProducts: (role: Role) =>
    ["ADMIN", "WAREHOUSE"].includes(role),

  canManageStock: (role: Role) =>
    ["ADMIN", "WAREHOUSE"].includes(role),

  canCreateChallan: (role: Role) =>
    ["ADMIN", "SALES"].includes(role),

  canConfirmChallan: (role: Role) =>
    ["ADMIN", "SALES"].includes(role),
};