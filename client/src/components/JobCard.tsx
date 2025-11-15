import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, AlertCircle, CheckCircle, User, Wrench } from "lucide-react";
import type { Job } from "@shared/schema";

interface JobCardProps {
  job: Job;
  onViewRecommendation?: (jobId: string) => void;
  onAssign?: (jobId: string) => void;
}

export function JobCard({ job, onViewRecommendation, onAssign }: JobCardProps) {
  const priorityVariant = {
    CRITICAL: "destructive" as const,
    HIGH: "default" as const,
    MEDIUM: "secondary" as const,
    LOW: "outline" as const,
  };

  const statusConfig = {
    READY: { icon: CheckCircle, label: "Ready", color: "text-green-600" },
    PARTS_AWAITING: { icon: Clock, label: "Parts Awaiting", color: "text-amber-600" },
    SLOT_AWAITING: { icon: AlertCircle, label: "Slot Awaiting", color: "text-orange-600" },
    ASSIGNED: { icon: User, label: "Assigned", color: "text-blue-600" },
    COMPLETED: { icon: CheckCircle, label: "Completed", color: "text-green-600" },
    IN_PROGRESS: { icon: Wrench, label: "In Progress", color: "text-blue-600" },
  };

  const status = statusConfig[job.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <Card className="p-4 hover-elevate" data-testid={`card-job-${job.jobId}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-medium" data-testid={`text-job-id-${job.jobId}`}>
              {job.jobId}
            </span>
            <Badge variant={priorityVariant[job.priority as keyof typeof priorityVariant]}>
              {job.priority}
            </Badge>
            <div className="flex items-center gap-1 text-xs">
              <StatusIcon className={`h-3 w-3 ${status.color}`} />
              <span className="text-muted-foreground">{status.label}</span>
            </div>
          </div>
          
          <h3 className="font-semibold text-base">{job.jobType}</h3>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {job.description}
          </p>

          <div className="flex flex-wrap gap-1">
            {job.requiredSkills.slice(0, 3).map((skill) => (
              <Badge key={skill} variant="outline" className="text-xs">
                {skill}
              </Badge>
            ))}
            {job.requiredSkills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{job.requiredSkills.length - 3}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {Math.floor(job.estimatedDuration / 60)}h {job.estimatedDuration % 60}m
            </span>
            <span>{job.requiredSlotType}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {job.status === "READY" && onViewRecommendation && (
            <Button
              size="sm"
              onClick={() => onViewRecommendation(job.jobId)}
              data-testid={`button-recommend-${job.jobId}`}
            >
              View AI
            </Button>
          )}
          {job.status === "READY" && onAssign && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAssign(job.jobId)}
              data-testid={`button-assign-${job.jobId}`}
            >
              Assign
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
