import type { Role } from "@/lib/types";

export const KITSW_DOMAIN = "kitsw.ac.in";

export const ADMIN_ALLOWLIST_EMAILS = [
  "principal@kitsw.ac.in",
  "mohdabdultauheed098@gmail.com",
] as const;

const ADMIN_ALLOWLIST = new Set<string>(ADMIN_ALLOWLIST_EMAILS);

export type ParsedKitswEmail = {
  role: Role;
  batchYear?: number;
  departmentCode?: string;
  studentSerial?: string;
};

const STUDENT_PATTERN = /^b(\d{2})([a-z]+)(\d{3,})$/i;
const STAFF_PATTERN = /^(es|staff)\.([a-z]+)(?:\.\d+)?$/i;

export function isKitswEmail(email: string | null | undefined) {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(`@${KITSW_DOMAIN}`);
}

export function isAdminAllowlistEmail(email: string | null | undefined) {
  if (!email) return false;
  return ADMIN_ALLOWLIST.has(email.trim().toLowerCase());
}

export function parseKitswEmail(email: string | null | undefined): ParsedKitswEmail | null {
  if (isAdminAllowlistEmail(email)) {
    return { role: "admin" };
  }

  if (!isKitswEmail(email)) return null;

  const local = email!.trim().toLowerCase().split("@")[0];

  const staffMatch = local.match(STAFF_PATTERN);
  if (staffMatch) {
    return {
      role: "staff",
      departmentCode: staffMatch[2],
    };
  }

  const studentMatch = local.match(STUDENT_PATTERN);
  if (studentMatch) {
    return {
      role: "student",
      batchYear: 2000 + Number(studentMatch[1]),
      departmentCode: studentMatch[2],
      studentSerial: studentMatch[3],
    };
  }

  return { role: "student" };
}

export function formatBatchLabel(batchYear?: number) {
  if (!batchYear) return "Batch not set";
  return `Batch ${batchYear}`;
}
