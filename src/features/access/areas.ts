// Roles in plain words.
//
// The database grants access through 150 detailed permissions such as
// "support_logs.edit". People manage roles through 14 areas instead, each with
// four levels: No access, Can view, Can edit, Full control. Choosing a level sets
// the area's detailed permissions; nothing else changes in the database, and the
// sidebar still follows each role's "view" permissions as before.

export type Level = "none" | "view" | "edit" | "full";
/** A role's current access to an area. "custom" means a mix that matches no single level. */
export type CurrentLevel = Level | "custom";

export const LEVELS: { value: Level; label: string; hint: string }[] = [
  { value: "none", label: "No access", hint: "Hidden" },
  { value: "view", label: "Can view", hint: "Read only" },
  { value: "edit", label: "Can edit", hint: "Add, change, export" },
  { value: "full", label: "Full control", hint: "Also delete" },
];

export type Area = {
  key: string;
  name: string;
  description: string;
  /** The part of a permission key before the dot, e.g. "support_logs". */
  resources: string[];
};

export const AREAS: Area[] = [
  {
    key: "residents",
    name: "Residents",
    description: "Resident records, About Me, medical, documents, onboarding, YP guide, independence passport and support plans.",
    resources: [
      "service_users",
      "service_user_about_me",
      "service_user_medical",
      "service_user_documents",
      "service_user_onboarding",
      "onboarding",
      "independence_passport",
      "yp_guide",
      "support_plans",
      "yp_central",
    ],
  },
  { key: "support_logs", name: "Support logs", description: "Daily support logs and their attachments.", resources: ["support_logs"] },
  { key: "key_work", name: "Key-work sessions", description: "Key-work sessions and their documents.", resources: ["kws"] },
  {
    key: "safeguarding",
    name: "Safeguarding and incidents",
    description: "Missing episodes, incidents and serious incidents.",
    resources: ["missing_episodes", "incidents", "serious_incidents"],
  },
  {
    key: "risk",
    name: "Risk assessments",
    description: "Resident and property risk assessments.",
    resources: ["risk_assessments", "risk_assessment", "location_risks"],
  },
  {
    key: "properties",
    name: "Properties",
    description: "Properties, rooms and property condition checks.",
    resources: ["properties", "rooms", "property_conditions"],
  },
  { key: "maintenance", name: "Maintenance", description: "Maintenance jobs.", resources: ["maintenance"] },
  {
    key: "quality",
    name: "Quality and compliance",
    description: "Quality assurance, compliance, compliance audit and approvals.",
    resources: ["quality_assurance", "compliance", "compliance_audit", "approvals"],
  },
  {
    key: "documents",
    name: "Documents",
    description: "Repository, core documents, shared links and pre-migration files.",
    resources: ["documents", "core_documents", "repository", "shared_links", "pre_migration"],
  },
  { key: "hr", name: "HR and recruitment", description: "Employees, HR documents and safer recruitment.", resources: ["hr", "safer_recruitment"] },
  { key: "finance", name: "Finance", description: "Finance and expenses.", resources: ["finance", "expenses"] },
  {
    key: "messages",
    name: "Messages and service desk",
    description: "Service desk, CEO inbox and emails to personal advisers.",
    resources: ["service_desk", "ceo_inbox", "notifications"],
  },
  { key: "overview", name: "Dashboard and reports", description: "Dashboard, reports and the user's own profile.", resources: ["dashboard", "reports", "profile"] },
  {
    key: "admin",
    name: "Administration",
    description: "Users, roles, organisations, the audit log and system pages. Give this only to people who run the system.",
    resources: [
      "users",
      "roles",
      "permissions",
      "role_assignments",
      "role_permissions",
      "organisations",
      "organisation_access",
      "organisation_memberships",
      "audit_log",
      "audit_logs",
      "pages",
      "page_permissions",
    ],
  },
];

/** Areas that hold no permissions in the current list are hidden; unknown permissions land in "Other". */
export const OTHER_AREA: Area = {
  key: "other",
  name: "Other",
  description: "Permissions that are not in any area yet.",
  resources: [],
};

const RANK: Record<Level, number> = { none: 0, view: 1, edit: 2, full: 3 };

/** The level a permission belongs to, from its action (the part after the dot). */
export function levelOfAction(action: string): Exclude<Level, "none"> {
  if (action === "view") return "view";
  if (action === "delete" || action === "manage") return "full";
  return "edit"; // create, edit, export, send, close, approve
}

export type PermissionLite = { id: string; key: string };

export function areaOf(permissionKey: string): Area {
  const resource = permissionKey.split(".")[0];
  return AREAS.find((area) => area.resources.includes(resource)) ?? OTHER_AREA;
}

/** The permissions an area needs for a level. */
export function permissionsForLevel(areaPermissions: PermissionLite[], level: Level): PermissionLite[] {
  return areaPermissions.filter((p) => RANK[levelOfAction(p.key.split(".")[1] ?? "")] <= RANK[level]);
}

/** Levels that differ from the one below them for this area (an area with only "view" permissions offers no "Can edit"). */
export function levelsFor(areaPermissions: PermissionLite[]): Level[] {
  const counts = LEVELS.map((level) => permissionsForLevel(areaPermissions, level.value).length);
  return LEVELS.filter((level, index) => index === 0 || counts[index] > counts[index - 1]).map((level) => level.value);
}

/** Which level a role has in an area, given the permission ids it holds. */
export function currentLevel(areaPermissions: PermissionLite[], held: Set<string>): CurrentLevel {
  const has = areaPermissions.filter((p) => held.has(p.id));
  if (!has.length) return "none";
  const ids = (list: PermissionLite[]) => list.map((p) => p.id).sort().join(",");
  const mine = ids(has);
  for (const level of ["view", "edit", "full"] as const) {
    if (ids(permissionsForLevel(areaPermissions, level)) === mine) return level;
  }
  return "custom";
}

export function levelLabel(level: CurrentLevel): string {
  return level === "custom" ? "Custom" : (LEVELS.find((l) => l.value === level)?.label ?? level);
}
