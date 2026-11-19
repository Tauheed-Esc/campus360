"use client";

import { useApp } from "@/contexts/AppContext";
import StudentDashboard from "./student/page";
import AdminDashboard from "./admin/page";
import StaffDashboard from "./tasks/page";

export default function DashboardHome() {
  const { currentRole } = useApp();

  if (currentRole === "admin") return <AdminDashboard />;
  if (currentRole === "staff") return <StaffDashboard />;
  return <StudentDashboard />;
}
