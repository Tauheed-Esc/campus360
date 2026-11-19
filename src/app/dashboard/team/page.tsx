"use client";

import { useState, useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Users,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Plus,
} from "lucide-react";
import type { Profile, Department } from "@/lib/types";

export default function TeamManagementPage() {
  const { profiles, departments, addProfile, updateProfile, deleteProfile } = useApp();
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("staff");
  const [showAdd, setShowAdd] = useState(false);
  const [newProfile, setNewProfile] = useState({ name: "", email: "", department: "" });

  const allProfiles = useMemo(() => {
    return profiles.filter((p) => p.role !== "admin");
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    return allProfiles.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [allProfiles, search]);

  const handleAddProfile = () => {
    if (!newProfile.name.trim() || !newProfile.email.trim()) return;
    const profile: Profile = {
      id: `prof-${Date.now()}`,
      name: newProfile.name,
      email: newProfile.email,
      role: selectedRole as "student" | "staff",
      campus: "KITSW Main Campus",
      phone: "",
      createdAt: new Date().toISOString(),
    };
    addProfile(profile);
    setNewProfile({ name: "", email: "", department: "" });
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this profile?")) {
      deleteProfile(id);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Team Management
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage campus staff and students
            </p>
          </div>
          <Button
            variant="gradient"
            size="sm"
            onClick={() => setShowAdd(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        </div>

        {/* Add Profile Form */}
        {showAdd && (
          <Card className="glass-card p-6 mb-6">
            <CardHeader>
              <CardTitle className="text-base">Add Team Member</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Name
                  </label>
                  <Input
                    value={newProfile.name}
                    onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                    placeholder="e.g., Aarav Reddy"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={newProfile.email}
                    onChange={(e) => setNewProfile({ ...newProfile, email: e.target.value })}
                    placeholder="e.g., aarav@kitw.ac.in"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Role
                  </label>
                  <Select
                    value={selectedRole}
                    onValueChange={(v) => setSelectedRole(v as "student" | "staff")}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleAddProfile}>
                  Add Member
                </Button>
                <Button variant="ghost" onClick={() => setShowAdd(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Team Members Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Name</TableHead>
                  <TableHead className="w-24">Email</TableHead>
                  <TableHead className="w-16">Role</TableHead>
                  <TableHead className="w-16">Department</TableHead>
                  <TableHead className="w-16">Phone</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProfiles.map((profile) => (
                  <TableRow key={profile.id}>
                    <TableCell className="font-medium text-foreground">{profile.name}</TableCell>
                    <TableCell className="text-muted-foreground">{profile.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-medium"
                        style={{
                          color: profile.role === "staff" ? "#00D4FF" : "#7865FF",
                          borderColor: profile.role === "staff" ? "#00D4FF40" : "#7865FF40",
                          background: profile.role === "staff" ? "#00D4FF15" : "#7865FF15",
                        }}
                      >
                        {profile.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{profile.department || "N/A"}</TableCell>
                    <TableCell className="text-muted-foreground">{profile.phone || "N/A"}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(profile.id)}
                        className="text-[#FF647C] border-[#FF647C]/30 hover:bg-[#FF647C]/10"
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Department Staffing */}
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            Department Staffing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept) => {
              const staff = profiles.filter(
                (p) => p.role === "staff" && p.department === dept.name
              );
              const students = profiles.filter(
                (p) => p.role === "student" && p.department === dept.name
              );
              return (
                <Card key={dept.id} className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="h-8 w-8 rounded-full"
                      style={{ background: dept.color }}
                    />
                    <h3 className="text-sm font-semibold text-foreground">{dept.name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{staff.length} Staff</span>
                    <span>{students.length} Students</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}