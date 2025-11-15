import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { StatsCard } from "@/components/StatsCard";
import { TechnicianCard } from "@/components/TechnicianCard";
import {
  CheckCircle,
  TrendingUp,
  Clock,
  AlertCircle,
  Loader2,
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
} from "recharts";

export default function Analytics() {
  const { data: jobStats, isLoading: isLoadingJobs } = useQuery<any>({
    queryKey: ['/api/analytics/jobs'],
  });

  const { data: techStats, isLoading: isLoadingTechs } = useQuery<any>({
    queryKey: ['/api/analytics/technicians'],
  });

  const { data: slotStats, isLoading: isLoadingSlots } = useQuery<any>({
    queryKey: ['/api/analytics/slots'],
  });

  const isLoading = isLoadingJobs || isLoadingTechs || isLoadingSlots;

  const statusData = jobStats ? [
    { name: "Ready", value: jobStats.byStatus.ready },
    { name: "Assigned", value: jobStats.byStatus.assigned },
    { name: "Parts Awaiting", value: jobStats.byStatus.partsAwaiting },
    { name: "Slot Awaiting", value: jobStats.byStatus.slotAwaiting },
    { name: "Completed", value: jobStats.byStatus.completed },
  ] : [];

  const priorityData = jobStats ? [
    { name: "Critical", value: jobStats.byPriority.critical },
    { name: "High", value: jobStats.byPriority.high },
    { name: "Medium", value: jobStats.byPriority.medium },
    { name: "Low", value: jobStats.byPriority.low },
  ] : [];

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Analytics & Insights</h1>
        <p className="text-muted-foreground">Performance metrics and operational analytics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Jobs"
          value={jobStats?.total || 0}
          icon={Clock}
          subtitle={`${jobStats?.avgDuration || 0} min avg`}
        />
        <StatsCard
          title="On-Time Rate"
          value={`${techStats?.summary?.avgOnTimePercentage || 0}%`}
          icon={CheckCircle}
          subtitle="Team average"
        />
        <StatsCard
          title="Slot Utilization"
          value={`${slotStats?.utilizationRate || 0}%`}
          icon={TrendingUp}
          subtitle={`${slotStats?.occupied || 0}/${slotStats?.total || 0} occupied`}
        />
        <StatsCard
          title="Available Techs"
          value={techStats?.summary?.available || 0}
          icon={AlertCircle}
          subtitle={`${techStats?.summary?.total || 0} total`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Jobs by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Jobs by Priority</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--chart-1))" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Top Technicians</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {techStats?.technicians
            ?.sort((a: any, b: any) => b.onTimePercentage - a.onTimePercentage)
            .slice(0, 6)
            .map((tech: any) => (
              <TechnicianCard
                key={tech.id}
                technician={{
                  id: tech.id,
                  techId: tech.techId,
                  name: tech.name,
                  skills: [],
                  certifications: [],
                  shiftStart: "08:00",
                  shiftEnd: "16:00",
                  currentStatus: tech.status,
                  currentJobId: null,
                  onTimePercentage: tech.onTimePercentage,
                  avgDurationDeviation: tech.avgDurationDeviation,
                }}
                score={tech.onTimePercentage}
                reasons={[
                  `${tech.skillCount} skills`,
                  `${tech.certificationCount} certifications`,
                  `${tech.onTimePercentage}% on-time rate`,
                ]}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
