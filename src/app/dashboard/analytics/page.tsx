"use client";

import { useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { TrendingUp, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { getStatusColor, getPriorityColor } from "@/lib/constants";

const COLORS = ["#7865FF", "#00D4FF", "#22C98B", "#FFB84D", "#FF647C", "#AA5CDB"];

export default function AdminAnalytics() {
  const { analytics, complaints, departments } = useApp();

  const categoryData = useMemo(() => {
    return analytics.complaintsByCategory.map((item) => ({
      name: item.category,
      value: item.count,
    }));
  }, [analytics.complaintsByCategory]);

  const statusData = useMemo(() => {
    return analytics.complaintsByStatus.map((item) => ({
      name: item.status,
      value: item.count,
      color: getStatusColor(item.status),
    }));
  }, [analytics.complaintsByStatus]);

  const priorityData = useMemo(() => {
    return analytics.complaintsByPriority.map((item) => ({
      name: item.priority,
      value: item.count,
      color: getPriorityColor(item.priority),
    }));
  }, [analytics.complaintsByPriority]);

  const buildingData = useMemo(() => {
    return analytics.complaintsByBuilding.map((item) => ({
      name: item.building,
      value: item.count,
    }));
  }, [analytics.complaintsByBuilding]);

  const monthlyData = useMemo(() => {
    return analytics.monthlyTrend.map((item) => ({
      name: item.month,
      complaints: item.complaints,
      resolved: item.resolved,
    }));
  }, [analytics.monthlyTrend]);

  const departmentData = useMemo(() => {
    return analytics.departmentPerformance.map((item) => ({
      name: item.department,
      completed: item.completed,
      pending: item.pending,
    }));
  }, [analytics.departmentPerformance]);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Analytics Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Comprehensive insights into campus maintenance performance
            </p>
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={<TrendingUp className="h-5 w-5 text-[#7865FF]" />}
            label="Total Complaints"
            value={analytics.totalComplaints}
            trend="All time"
          />
          <StatCard
            icon={<Clock className="h-5 w-5 text-[#FFB84D]" />}
            label="Pending"
            value={analytics.pendingComplaints}
            trend="Awaiting action"
          />
          <StatCard
            icon={<AlertCircle className="h-5 w-5 text-[#00D4FF]" />}
            label="In Progress"
            value={analytics.inProgressComplaints}
            trend="Being handled"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5 text-[#22C98B]" />}
            label="Resolved"
            value={analytics.resolvedComplaints}
            trend={`${Math.round((analytics.resolvedComplaints / analytics.totalComplaints) * 100)}% rate`}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Trend */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Complaint Trends Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#11182B",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="complaints"
                    stroke="#7865FF"
                    strokeWidth={2}
                    dot={{ fill: "#7865FF", r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="resolved"
                    stroke="#22C98B"
                    strokeWidth={2}
                    dot={{ fill: "#22C98B", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Complaints by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#11182B",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Status Distribution */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Complaints by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#11182B",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="value" fill="#7865FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Priority Distribution */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Priority Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#11182B",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="value" fill="#00D4FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Building Distribution */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Building-wise Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={buildingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#11182B",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="value" fill="#22C98B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Department Performance */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Department Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#11182B",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="completed" fill="#22C98B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" fill="#FFB84D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  trend: string;
}) {
  return (
    <Card className="glass-card p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground/70 font-medium">{label}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          <p className="text-[10px] text-muted-foreground/50 mt-1">{trend}</p>
        </div>
        <div className="h-10 w-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
          {icon}
        </div>
      </div>
    </Card>
  );
}