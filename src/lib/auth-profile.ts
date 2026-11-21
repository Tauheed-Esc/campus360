import type { User } from "@supabase/supabase-js";
import type { Profile, Role } from "@/lib/types";

export function profileFromAuthUser(
  user: User,
  storedProfile?: {
    name?: string | null;
    role?: Role | null;
    campus?: string | null;
    phone?: string | null;
    department?: string | null;
    department_code?: string | null;
    academic_department?: string | null;
    batch_year?: number | null;
    student_serial?: string | null;
    onboarded?: boolean | null;
  } | null
): Profile {
  const metadataName =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.user_metadata?.display_name;
  const metadataRole = storedProfile?.role;

  return {
    id: user.id,
    name: storedProfile?.name || metadataName || user.email?.split("@")[0] || "Campus user",
    email: user.email || "",
    role: metadataRole === "staff" || metadataRole === "admin" ? metadataRole : "student",
    campus: storedProfile?.campus || "KITSW Main Campus",
    phone: storedProfile?.phone || user.phone || undefined,
    department: storedProfile?.department || undefined,
    departmentCode: storedProfile?.department_code || undefined,
    academicDepartment: storedProfile?.academic_department || undefined,
    batchYear: storedProfile?.batch_year ?? undefined,
    studentSerial: storedProfile?.student_serial || undefined,
    onboarded: storedProfile?.onboarded ?? false,
    avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture || undefined,
    createdAt: user.created_at,
  };
}
