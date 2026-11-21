import type { Role } from "@/lib/types";

export const KITSW_DOMAIN = "kitsw.ac.in";

export type ParsedKitswEmail = {
  role: Role;
  batchYear?: number;
  departmentCode?: string;
  studentSerial?: string;
};

const STUDENT_PATTERN = /^b(\d{2})([a-z]+)(\d{3,})$/i;
const STAFF_PATTERN = /^(es|staff)\.([a-z]+)(?:\.\d+)?$/i;
const ADMIN_PATTERN = /^admin(?:\.[a-z]+)?$/i;

export function isKitswEmail(email: string | null | undefined) {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(`@${KITSW_DOMAIN}`);
}

export function parseKitswEmail(email: string | null | undefined): ParsedKitswEmail | null {
  if (!isKitswEmail(email)) return null;

  const local = email!.trim().toLowerCase().split("@")[0];

  if (ADMIN_PATTERN.test(local)) {
    return { role: "admin" };
  }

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
