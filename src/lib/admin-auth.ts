/**
 * Shared dashboard password used by the existing admin dashboard.
 * Kept in one place so new isolated admin APIs (hero slider) can verify
 * requests without touching any existing customer-data module.
 */
export const ADMIN_PASSWORD = "oreo2552000";

export function isValidAdminPassword(value: string | null | undefined): boolean {
  return value === ADMIN_PASSWORD;
}
