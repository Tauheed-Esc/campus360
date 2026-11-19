"use client";

import { useState, useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Building2, Users, Clock, Plus, Search } from "lucide-react";
import type { Department } from "@/lib/types";

export default function DepartmentsPage() {
  const { departments, profiles, addDepartment, updateDepartment, deleteDepartment } = useApp();
  const [search, setSearch] = useState("");
  const [newDept, setNewDept] = useState({ name: "", head: "", color: "#7865FF" });
  const [showAdd, setShowAdd] = useState(false);

  const filteredDepartments = useMemo(() => {
    return departments.filter((d) =>
      d.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [departments, search]);

  const handleAddDept = () => {
    if (!newDept.name.trim()) return;
    const dept: Department = {
      id: `dept-${Date.now()}`,
      name: newDept.name,
      head: newDept.head || "Unassigned",
      staffCount: 0,
      taskLoad: 0,
      completedTasks: 0,
      avgResolutionTime: "N/A",
      color: newDept.color,
    };
    addDepartment(dept);
    setNewDept({ name: "", head: "", color: "#7865FF" });
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this department?")) {
      deleteDepartment(id);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Departments
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage campus maintenance departments
            </p>
          </div>
          <Button
            variant="gradient"
            size="sm"
            onClick={() => setShowAdd(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Department
          </Button>
        </div>

        {/* Add Department Form */}
        {showAdd && (
          <Card className="glass-card p-6 mb-6">
            <CardHeader>
              <CardTitle className="text-base">Add New Department</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Department Name
                  </label>
                  <Input
                    value={newDept.name}
                    onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                    placeholder="e.g., Electrical"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Department Head
                  </label>
                  <Input
                    value={newDept.head}
                    onChange={(e) => setNewDept({ ...newDept, head: e.target.value })}
                    placeholder="e.g., Suresh Babu"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={handleAddDept}
                    className="w-full"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Departments Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Department</TableHead>
                  <TableHead className="w-20">Head</TableHead>
                  <TableHead className="w-16">Staff</TableHead>
                  <TableHead className="w-16">Task Load</TableHead>
                  <TableHead className="w-20">Completed</TableHead>
                  <TableHead className="w-20">Avg Resolution</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDepartments.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-6 w-6 rounded-full"
                          style={{ background: dept.color }}
                        />
                        {dept.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{dept.head}</TableCell>
                    <TableCell className="text-muted-foreground">{dept.staffCount}</TableCell>
                    <TableCell className="text-muted-foreground">{dept.taskLoad}</TableCell>
                    <TableCell className="text-muted-foreground">{dept.completedTasks}</TableCell>
                    <TableCell className="text-muted-foreground">{dept.avgResolutionTime}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(dept.id)}
                        className="text-[#FF647C] border-[#FF647C]/30 hover:bg-[#FF647C]/10"
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Department Staff */}
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            Department Staff
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept) => {
              const staff = profiles.filter((p) => p.role === "staff" && p.department === dept.name);
              return (
                <Card key={dept.id} className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="h-8 w-8 rounded-full"
                      style={{ background: dept.color }}
                    />
                    <h3 className="text-sm font-semibold text-foreground">{dept.name}</h3>
                  </div>
                  <div className="space-y-2">
                    {staff.length === 0 ? (
                      <p className="text-xs text-muted-foreground/50">No staff assigned</p>
                    ) : (
                      staff.map((s) => (
                        <div key={s.id} className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02]">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-[10px]">
                              {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-foreground">{s.name}</span>
                        </div>
                      ))
                    )}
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
