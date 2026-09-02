export const RBAC_ACTIONS = ["view", "create", "edit", "delete", "export"];

export const ROLE_MANAGEMENT_PERMISSIONS = {
  viewRoles: "roles.view",
  createRoles: "roles.create",
  editRoles: "roles.edit",
  deleteRoles: "roles.delete",
  viewPermissions: "permissions.view",
  createPermissions: "permissions.create",
  editPermissions: "permissions.edit",
  deletePermissions: "permissions.delete",
  viewRolePermissions: "role_permissions.view",
  manageRolePermissions: "role_permissions.manage",
};

export function normaliseRoleKey(value) {
  return value?.toString().trim().toLowerCase() || null;
}

export function permissionKey(resource, action) {
  return `${resource}.${action}`;
}
