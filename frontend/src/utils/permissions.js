import { getCurrentRole } from "./auth";

export const isAdmin = () => getCurrentRole() === "Admin";

export const isSales = () => getCurrentRole() === "Sales";

export const canManageProducts = () => {
  return isAdmin();
};

export const canManageCustomers = () => {
  return ["Admin", "Sales"].includes(getCurrentRole());
};

export const canManageSalesOrders = () => {
  return ["Admin", "Sales"].includes(getCurrentRole());
};