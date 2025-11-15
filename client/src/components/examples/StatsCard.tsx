import { StatsCard } from '../StatsCard';
import { CheckCircle } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <StatsCard
        title="Jobs Completed"
        value={42}
        icon={CheckCircle}
        trend={{ value: 12, isPositive: true }}
      />
      <StatsCard
        title="Active Jobs"
        value={8}
        icon={CheckCircle}
        subtitle="In progress"
      />
    </div>
  );
}
