"use client";

import React from "react";
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  User,
  LockKeyhole,
} from "lucide-react";

import { RoleForm } from "./RoleForm";
import { PageForm } from "./PageForm";
import { PermissionForm } from "./PermissionForm";

export default function PermissionsView(props) {
  const {
    ACTIONS,
    ACTION_LABELS,
    mode,
    setMode,

    roles,
    permissions,
    rolePermissions,

    selectedRole,
    selectedPermission,
    selectedPage,

    selectedRoleId,
    setSelectedRoleId,

    selectedPermissionId,
    setSelectedPermissionId,

    selectedPageId,
    setSelectedPageId,

    roleForm,
    setRoleForm,

    permissionForm,
    setPermissionForm,

    pageForm,
    setPageForm,

    pages,
    pagePermissions,

    isSaving,

    isRoleEditing,
    setIsRoleEditing,

    isPermissionEditing,
    setIsPermissionEditing,

    isPageEditing,
    setIsPageEditing,

    groupedPermissions,

    can,
    canCreateRole,
    canEditRole,
    canDeleteRole,

    canCreatePermission,
    canEditPermission,
    canDeletePermission,

    canManageRolePermissions,

    canViewPages,
    canCreatePage,
    canEditPage,
    canDeletePage,

    canViewPagePermissions,
    canManagePagePermissions,

    loadData,
    isGranted,
    togglePermission,
    saveRoleAccess,

    saveRole,
    deleteRole,

    savePermission,
    deletePermission,

    togglePagePermission,
    savePageAccess,

    savePage,
    deletePage,

    beginNewPage,
    beginNewRole,
    beginNewPermission,
  } = props;

  return (
    <div className="min-h-screen text-[#121212] p-6 md:p-12 font-sans antialiased">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#121212]/10 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-5 w-5 text-[#121212]/70" />

              <span className="text-xs uppercase tracking-widest font-semibold text-[#121212]/60">
                System Security
              </span>
            </div>

            <h1 className="text-3xl font-serif font-normal tracking-tight">
              Roles & Permissions
            </h1>

            <p className="text-sm text-[#121212]/60 mt-1">
              Manage roles, permission definitions, and role-to-permission
              access without hardcoded role rules.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#F5F2EB] border border-[#121212]/10 rounded hover:bg-[#121212]/5 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refresh
            </button>

            {mode === "roles" && canCreateRole && (
              <button
                type="button"
                onClick={beginNewRole}
                className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
              >
                <Plus className="h-3.5 w-3.5" />
                New Role
              </button>
            )}

            {mode === "pages" && canCreatePage && (
              <button
                type="button"
                onClick={beginNewPage}
                className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
              >
                <Plus className="h-3.5 w-3.5" />
                New Page
              </button>
            )}

            {mode === "permissions" && canCreatePermission && (
              <button
                type="button"
                onClick={beginNewPermission}
                className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
              >
                <Plus className="h-3.5 w-3.5" />
                New Permission
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#121212]/10 pb-2">
          {[
            ["access", "Role Access"],
            ["roles", "Roles"],
            ["permissions", "Permissions"],
            ["pages", "Pages & Access"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-colors ${
                mode === id
                  ? "bg-[#121212] text-[#FAF9F6]"
                  : "text-[#121212]/60 hover:bg-[#F5F2EB]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ============================================================
            ROLE ACCESS
        ============================================================ */}
        {mode === "access" && can("role_permissions.view") && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Roles */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50">
                  User Roles
                </span>

                <span className="text-[10px] text-[#121212]/40">
                  {roles.length} roles
                </span>
              </div>

              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`w-full text-left p-4 flex items-center justify-between transition-colors ${
                      selectedRoleId === role.id
                        ? "bg-[#121212] text-[#FAF9F6]"
                        : "hover:bg-[#F5F2EB]/60"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{role.name}</div>

                      <div
                        className={`text-xs mt-0.5 ${
                          selectedRoleId === role.id
                            ? "text-[#FAF9F6]/60"
                            : "text-[#121212]/50"
                        }`}
                      >
                        {role.description || role.key}
                      </div>
                    </div>

                    <User className="h-4 w-4 opacity-40" />
                  </button>
                ))}
              </div>
            </div>

            {/* Permissions */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#F5F2EB] border border-[#121212]/10 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50 block">
                    Modifying Access For
                  </span>

                  <span className="text-base font-serif font-medium">
                    {selectedRole?.name || "Select a role"}
                  </span>
                </div>

                <div className="text-xs bg-[#121212]/5 px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
                  {rolePermissions.size} permissions enabled
                </div>
              </div>

              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 space-y-6 shadow-sm">
                {groupedPermissions.map(([category, categoryPermissions]) => {
                  const resourceGroups = Object.values(
                    categoryPermissions.reduce((groups, permission) => {
                      if (!groups[permission.resource]) {
                        groups[permission.resource] = {
                          resource: permission.resource,
                          name: permission.name.replace(/\s+—\s+.*$/, ""),
                          permissions: [],
                        };
                      }

                      groups[permission.resource].permissions.push(permission);

                      return groups;
                    }, {}),
                  );

                  return (
                    <div key={category} className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212]/40 border-b border-[#121212]/5 pb-1">
                        {category}
                      </h3>

                      <div className="grid grid-cols-[minmax(180px,1fr)_repeat(8,56px)] items-center gap-2 pb-2 text-[10px] uppercase tracking-wider text-[#121212]/40">
                        <span>Permission</span>

                        {ACTIONS.map((action) => (
                          <span key={action} className="text-center">
                            {ACTION_LABELS[action]}
                          </span>
                        ))}
                      </div>

                      <div className="divide-y divide-[#121212]/5">
                        {resourceGroups.map((group) => (
                          <div
                            key={group.resource}
                            className="py-3 grid grid-cols-[minmax(180px,1fr)_repeat(8,56px)] items-center gap-2"
                          >
                            <div>
                              <span className="text-sm font-medium block">
                                {group.name}
                              </span>

                              <span className="text-[11px] font-mono text-[#121212]/40">
                                {group.resource}
                              </span>
                            </div>

                            {ACTIONS.map((action) => {
                              const actionPermission = group.permissions.find(
                                (permission) => permission.action === action,
                              );

                              if (!actionPermission) {
                                return <span key={action} />;
                              }

                              const checked = isGranted(actionPermission.id);

                              return (
                                <button
                                  key={action}
                                  type="button"
                                  aria-label={`${actionPermission.name}: ${
                                    checked ? "enabled" : "disabled"
                                  }`}
                                  onClick={() =>
                                    togglePermission(actionPermission.id)
                                  }
                                  disabled={isSaving}
                                  className={`mx-auto h-7 w-7 rounded border flex items-center justify-center transition-colors ${
                                    checked
                                      ? "bg-[#121212] text-[#FAF9F6] border-[#121212]"
                                      : "bg-transparent border-[#121212]/15 text-transparent hover:border-[#121212]/40"
                                  } disabled:opacity-50`}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {canManageRolePermissions && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={saveRoleAccess}
                    disabled={isSaving || !selectedRole}
                    className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded shadow-sm disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}

                    {isSaving ? "Saving..." : "Save Role Access"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            ROLES
        ============================================================ */}
        {mode === "roles" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
                Roles
              </span>

              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setSelectedRoleId(role.id);
                      setIsRoleEditing(canEditRole);
                    }}
                    className={`w-full text-left p-4 flex items-center justify-between ${
                      selectedRoleId === role.id
                        ? "bg-[#121212] text-[#FAF9F6]"
                        : "hover:bg-[#F5F2EB]/60"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{role.name}</div>

                      <div
                        className={`text-xs mt-0.5 ${
                          selectedRoleId === role.id
                            ? "text-[#FAF9F6]/60"
                            : "text-[#121212]/50"
                        }`}
                      >
                        {role.key}
                      </div>
                    </div>

                    <Pencil className="h-3.5 w-3.5 opacity-40" />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                    Role Definition
                  </span>

                  <h2 className="text-xl font-serif mt-1">
                    {selectedRole ? selectedRole.name : "New Role"}
                  </h2>
                </div>

                {selectedRole?.is_system && (
                  <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EB] px-2 py-1 rounded">
                    System role
                  </span>
                )}
              </div>

              <RoleForm
                canEdit={canEditRole}
                canDelete={canDeleteRole}
                form={roleForm}
                setForm={setRoleForm}
                editing={isRoleEditing}
                setEditing={setIsRoleEditing}
                selected={selectedRole}
                onSave={saveRole}
                onDelete={deleteRole}
                isSaving={isSaving}
              />
            </div>
          </div>
        )}

        {/* ============================================================
            PERMISSIONS
        ============================================================ */}
        {mode === "permissions" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
                Permission Catalogue
              </span>

              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm max-h-[620px] overflow-y-auto">
                {permissions.map((permission) => (
                  <button
                    key={permission.id}
                    type="button"
                    onClick={() => {
                      setSelectedPermissionId(permission.id);
                      setIsPermissionEditing(canEditPermission);
                    }}
                    className={`w-full text-left p-4 flex items-center justify-between ${
                      selectedPermissionId === permission.id
                        ? "bg-[#121212] text-[#FAF9F6]"
                        : "hover:bg-[#F5F2EB]/60"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">
                        {permission.name}
                      </div>

                      <div
                        className={`text-xs mt-0.5 font-mono ${
                          selectedPermissionId === permission.id
                            ? "text-[#FAF9F6]/60"
                            : "text-[#121212]/50"
                        }`}
                      >
                        {permission.key}
                      </div>
                    </div>

                    <Pencil className="h-3.5 w-3.5 opacity-40" />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                    Permission Definition
                  </span>

                  <h2 className="text-xl font-serif mt-1">
                    {selectedPermission
                      ? selectedPermission.name
                      : "New Permission"}
                  </h2>
                </div>

                {selectedPermission?.is_system && (
                  <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EB] px-2 py-1 rounded">
                    System permission
                  </span>
                )}
              </div>

              <PermissionForm
                canEdit={canEditPermission}
                canDelete={canDeletePermission}
                form={permissionForm}
                setForm={setPermissionForm}
                editing={isPermissionEditing}
                setEditing={setIsPermissionEditing}
                selected={selectedPermission}
                onSave={savePermission}
                onDelete={deletePermission}
                isSaving={isSaving}
              />
            </div>
          </div>
        )}

        {/* ============================================================
            PAGES & ACCESS
        ============================================================ */}
        {mode === "pages" && canViewPages && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Application Pages */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50">
                  Application Pages
                </span>

                <span className="text-[10px] text-[#121212]/40">
                  {pages.length} pages
                </span>
              </div>

              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm max-h-[620px] overflow-y-auto">
                {pages.length === 0 ? (
                  <div className="p-6 text-sm text-[#121212]/50">
                    No application pages are available to you.
                  </div>
                ) : (
                  pages.map((page) => (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => {
                        setSelectedPageId(page.id);
                        setIsPageEditing(false);
                      }}
                      className={`w-full text-left p-4 flex items-center justify-between transition-colors ${
                        selectedPageId === page.id
                          ? "bg-[#121212] text-[#FAF9F6]"
                          : "hover:bg-[#F5F2EB]/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {page.name}
                        </div>

                        <div
                          className={`text-xs mt-0.5 font-mono truncate ${
                            selectedPageId === page.id
                              ? "text-[#FAF9F6]/60"
                              : "text-[#121212]/50"
                          }`}
                        >
                          {page.route}
                        </div>
                      </div>

                      {page.is_system && (
                        <LockKeyhole className="h-3.5 w-3.5 opacity-40 shrink-0 ml-3" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Page Definition + Access */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                      Page Definition
                    </span>

                    <h2 className="text-xl font-serif mt-1">
                      {selectedPage
                        ? selectedPage.name
                        : isPageEditing
                          ? "New Page"
                          : "Select a page"}
                    </h2>
                  </div>

                  {selectedPage?.is_system && (
                    <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EB] px-2 py-1 rounded">
                      System page
                    </span>
                  )}
                </div>

                {!selectedPage && !isPageEditing ? (
                  <div className="rounded-lg border border-dashed border-[#121212]/10 p-10 text-center text-sm text-[#121212]/50">
                    Select an application page to inspect its access
                    requirements and actions.
                  </div>
                ) : (
                  <PageForm
                    canEdit={canEditPage}
                    canDelete={canDeletePage}
                    form={pageForm}
                    setForm={setPageForm}
                    editing={isPageEditing}
                    setEditing={setIsPageEditing}
                    selected={selectedPage}
                    onSave={savePage}
                    onDelete={deletePage}
                    isSaving={isSaving}
                  />
                )}
              </div>

              {selectedPage && canViewPagePermissions && (
                <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                        Page Access
                      </span>

                      <h3 className="text-lg font-serif mt-1">
                        Permissions required for {selectedPage.name}
                      </h3>
                    </div>

                    <span className="text-xs bg-[#F5F2EB] px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
                      {pagePermissions.size} assigned
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
                    {permissions.map((permission) => {
                      const checked = pagePermissions.has(permission.id);

                      return (
                        <button
                          key={permission.id}
                          type="button"
                          disabled={!canManagePagePermissions || isSaving}
                          onClick={() => togglePagePermission(permission.id)}
                          className={`text-left p-3 rounded-lg border transition-colors ${
                            checked
                              ? "border-[#121212] bg-[#F5F2EB]"
                              : "border-[#121212]/10 hover:bg-[#F5F2EB]/50"
                          } disabled:opacity-50`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 h-5 w-5 rounded border flex items-center justify-center shrink-0 ${
                                checked
                                  ? "bg-[#121212] text-[#FAF9F6] border-[#121212]"
                                  : "border-[#121212]/20"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>

                            <span className="min-w-0">
                              <span className="block text-sm font-medium truncate">
                                {permission.name}
                              </span>

                              <span className="block text-[11px] font-mono text-[#121212]/40 truncate">
                                {permission.key}
                              </span>
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {canManagePagePermissions && (
                    <div className="flex justify-end mt-5">
                      <button
                        type="button"
                        onClick={savePageAccess}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded shadow-sm disabled:opacity-50"
                      >
                        {isSaving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}

                        {isSaving ? "Saving..." : "Save Page Access"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Security Information */}
        <div className="flex flex-col sm:flex-row gap-6 p-5 bg-[#F5F2EB] border border-[#121212]/10 rounded-lg text-xs text-[#121212]/70">
          <div className="flex items-start gap-2.5 flex-1">
            <ShieldCheck className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />

            <p>
              <strong className="text-[#121212]">Security boundary:</strong>{" "}
              this page manages database-backed roles and permissions. Frontend
              visibility is only a convenience; Supabase RLS must remain the
              enforcement layer.
            </p>
          </div>

          <div className="hidden sm:block w-px bg-[#121212]/10 self-stretch" />

          <div className="flex items-start gap-2.5 flex-1">
            <LockKeyhole className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />

            <p>
              <strong className="text-[#121212]">Administrator:</strong> Admin
              is a normal database role with an explicit full permission set.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
