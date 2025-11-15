import { Card } from "@/components/ui/card";
import { StatsCard } from "@/components/StatsCard";
import { TechnicianCard } from "@/components/TechnicianCard";
import {
  CheckCircle,
  TrendingUp,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { mockTechnicians } from "@/lib/mockData";

export default function Analytics() {
  //todo: remove mock functionality
  const jobCompletionData = [
    { name: "Mon", onTime: 12, early: 5, late: 2 },
    { name: "Tue", onTime: 15, early: 7, late: 1 },
    { name: "Wed", onTime: 11, early: 4, late: 3 },
    { name: "Thu", onTime: 14, early: 6, late: 2 },
    { name: "Fri", onTime: 13, early: 8, late: 1 },
  ];

  //todo: remove mock functionality
  const slotUtilizationData = [
    { name: "Heavy", value: 75 },
    { name: "Medium", value: 60 },
    { name: "Light", value: 85 },
  ];

  //todo: remove mock functionality
  const performanceTrendData = [
    { week: "W1", efficiency: 82 },
    { week: "W2", efficiency: 85 },
    { week: "W3", efficiency: 88 },
    { week: "W4", efficiency: 91 },
  ];

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Analytics & Insights</h1>
        <p className="text-muted-foreground">Performance metrics and operational analytics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Avg Completion Time"
          value="4.2h"
          icon={Clock}
          trend={{ value: -8, isPositive: true }}
        />
        <StatsCard
          title="On-Time Rate"
          value="92%"
          icon={CheckCircle}
          trend={{ value: 5, isPositive: true }}
        />
        <StatsCard
          title="Slot Utilization"
          value="78%"
          icon={TrendingUp}
          subtitle="Last 7 days"
        />
        <StatsCard
          title="AI Accuracy"
          value="94%"
          icon={AlertCircle}
          trend={{ value: 3, isPositive: true }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Job Completion Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={jobCompletionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="early" stackId="a" fill="hsl(var(--chart-3))" name="Early" />
              <Bar dataKey="onTime" stackId="a" fill="hsl(var(--chart-1))" name="On Time" />
              <Bar dataKey="late" stackId="a" fill="hsl(var(--chart-5))" name="Late" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Slot Utilization</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={slotUtilizationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {slotUtilizationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Performance Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={performanceTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="efficiency"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              name="Efficiency %"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Top Performing Technicians</h3>
        <div className="space-y-3">
          {mockTechnicians
            .sort((a, b) => b.onTimePercentage - a.onTimePercentage)
            .map((tech) => (
              <TechnicianCard key={tech.id} technician={tech} />
            ))}
        </div>
      </Card>
    </div>
  );
}
