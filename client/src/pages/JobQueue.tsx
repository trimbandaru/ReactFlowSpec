import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AIRecommendationPanel } from "@/components/AIRecommendationPanel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Clock, CheckCircle, AlertCircle, User, Wrench, Sparkles, Loader2 } from "lucide-react";
import type { Job } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function JobQueue() {
  const [selectedJobIds, setSelectedJobIds] = useState<Set<string>>(new Set());
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showRecommendation, setShowRecommendation] = useState(false);
  const { toast } = useToast();

  const { data: jobs = [], isLoading: isLoadingJobs } = useQuery<Job[]>({
    queryKey: ['/api/jobs'],
  });

  const { data: recommendation, isLoading: isLoadingRecommendation } = useQuery({
    queryKey: ['/api/ai/recommend', selectedJobId],
    enabled: !!selectedJobId && showRecommendation,
  });

  const bulkAssignMutation = useMutation({
    mutationFn: async (assignments: Array<{ jobId: string; technicianId: string; slotId: string }>) => {
      const res = await apiRequest('POST', '/api/ai/assign-bulk', { assignments });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/technicians'] });
      queryClient.invalidateQueries({ queryKey: ['/api/slots'] });
      toast({
        title: "Jobs Assigned",
        description: "Selected jobs have been assigned successfully",
      });
      setSelectedJobIds(new Set());
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to assign jobs",
        variant: "destructive",
      });
    },
  });

  const readyJobs = jobs.filter((j) => j.status === "READY");
  const partsAwaitingJobs = jobs.filter((j) => j.status === "PARTS_AWAITING");
  const slotAwaitingJobs = jobs.filter((j) => j.status === "SLOT_AWAITING");
  const assignedJobs = jobs.filter((j) => j.status === "ASSIGNED");
  const completedJobs = jobs.filter((j) => j.status === "COMPLETED");

  const handleSelectJob = (jobId: string, checked: boolean) => {
    const newSelected = new Set(selectedJobIds);
    if (checked) {
      newSelected.add(jobId);
    } else {
      newSelected.delete(jobId);
    }
    setSelectedJobIds(newSelected);
  };

  const handleSelectAll = (jobs: Job[], checked: boolean) => {
    const newSelected = new Set(selectedJobIds);
    jobs.forEach((job) => {
      if (checked) {
        newSelected.add(job.id);
      } else {
        newSelected.delete(job.id);
      }
    });
    setSelectedJobIds(newSelected);
  };

  const handleBulkApprove = async () => {
    const selectedJobs = jobs.filter((j) => selectedJobIds.has(j.id));
    
    const assignments = await Promise.all(
      selectedJobs.map(async (job) => {
        const rec = await fetch(`/api/ai/recommend/${job.jobId}`).then(r => r.json());
        if (rec.recommendations && rec.recommendations.length > 0 && rec.slotRecommendation) {
          return {
            jobId: job.jobId,
            technicianId: rec.recommendations[0].technician.id,
            slotId: rec.slotRecommendation.slot.id,
          };
        }
        return null;
      })
    );
    
    const validAssignments = assignments.filter(Boolean) as Array<{ jobId: string; technicianId: string; slotId: string }>;
    
    if (validAssignments.length > 0) {
      bulkAssignMutation.mutate(validAssignments);
    }
  };

  const handleViewRecommendation = (jobId: string) => {
    setSelectedJobId(jobId);
    setShowRecommendation(true);
  };

  const selectedJob = jobs.find((j) => j.jobId === selectedJobId) || null;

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

  const renderJobTable = (jobs: Job[], showActions: boolean = false) => {
    const allSelected = jobs.length > 0 && jobs.every((job) => selectedJobIds.has(job.id));

    return (
      <>
        {showActions && selectedJobIds.size > 0 && (
          <div className="mb-4 flex items-center gap-2">
            <Button 
              onClick={handleBulkApprove} 
              data-testid="button-bulk-approve"
              disabled={bulkAssignMutation.isPending}
            >
              {bulkAssignMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Approve Selected ({selectedJobIds.size})
            </Button>
            <Button
              variant="outline"
              onClick={() => setSelectedJobIds(new Set())}
              data-testid="button-clear-selection"
            >
              Clear Selection
            </Button>
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              {showActions && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) => handleSelectAll(jobs, checked as boolean)}
                    data-testid="checkbox-select-all"
                  />
                </TableHead>
              )}
              <TableHead>Job ID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Skills Required</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Slot Type</TableHead>
              {showActions && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showActions ? 9 : 8} className="text-center text-muted-foreground py-8">
                  No jobs in this queue
                </TableCell>
              </TableRow>
            ) : (
              jobs.map((job) => {
                const status = statusConfig[job.status as keyof typeof statusConfig];
                const StatusIcon = status.icon;
                
                return (
                  <TableRow key={job.id} data-testid={`row-job-${job.jobId}`}>
                    {showActions && (
                      <TableCell>
                        <Checkbox
                          checked={selectedJobIds.has(job.id)}
                          onCheckedChange={(checked) => handleSelectJob(job.id, checked as boolean)}
                          data-testid={`checkbox-job-${job.jobId}`}
                        />
                      </TableCell>
                    )}
                    <TableCell className="font-mono font-medium">{job.jobId}</TableCell>
                    <TableCell>{job.jobType}</TableCell>
                    <TableCell>
                      <Badge variant={priorityVariant[job.priority as keyof typeof priorityVariant]}>
                        {job.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <StatusIcon className={`h-3 w-3 ${status.color}`} />
                        <span className="text-xs">{status.label}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {job.requiredSkills.slice(0, 2).map((skill) => (
                          <Badge key={skill} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {job.requiredSkills.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{job.requiredSkills.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className="h-3 w-3" />
                        {Math.floor(job.estimatedDuration / 60)}h {job.estimatedDuration % 60}m
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{job.requiredSlotType}</TableCell>
                    {showActions && (
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewRecommendation(job.jobId)}
                          data-testid={`button-view-ai-${job.jobId}`}
                        >
                          View AI
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </>
    );
  };

  if (isLoadingJobs) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Job Queue Management</h1>
        <p className="text-muted-foreground">Monitor and manage job assignments across all queues</p>
      </div>

      <Tabs defaultValue="ready" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ready" data-testid="tab-ready">
            Ready ({readyJobs.length})
          </TabsTrigger>
          <TabsTrigger value="parts" data-testid="tab-parts">
            Parts Awaiting ({partsAwaitingJobs.length})
          </TabsTrigger>
          <TabsTrigger value="slots" data-testid="tab-slots">
            Slot Awaiting ({slotAwaitingJobs.length})
          </TabsTrigger>
          <TabsTrigger value="assigned" data-testid="tab-assigned">
            Assigned ({assignedJobs.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">
            Completed ({completedJobs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ready">
          <Card className="p-6">
            {renderJobTable(readyJobs, true)}
          </Card>
        </TabsContent>

        <TabsContent value="parts">
          <Card className="p-6">
            {renderJobTable(partsAwaitingJobs)}
          </Card>
        </TabsContent>

        <TabsContent value="slots">
          <Card className="p-6">
            {renderJobTable(slotAwaitingJobs)}
          </Card>
        </TabsContent>

        <TabsContent value="assigned">
          <Card className="p-6">
            {renderJobTable(assignedJobs)}
          </Card>
        </TabsContent>

        <TabsContent value="completed">
          <Card className="p-6">
            {renderJobTable(completedJobs)}
          </Card>
        </TabsContent>
      </Tabs>

      <AIRecommendationPanel
        isOpen={showRecommendation}
        onClose={() => setShowRecommendation(false)}
        job={selectedJob}
        recommendations={recommendation?.recommendations || []}
        slotRecommendation={recommendation?.slotRecommendation || null}
        isLoading={isLoadingRecommendation}
        onApprove={async () => {
          if (recommendation && selectedJob) {
            const topRec = recommendation.recommendations[0];
            const slot = recommendation.slotRecommendation;
            
            if (topRec && slot) {
              try {
                await apiRequest('POST', '/api/ai/assign', {
                  jobId: selectedJob.jobId,
                  technicianId: topRec.technician.id,
                  slotId: slot.slot.id,
                });
                
                queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
                queryClient.invalidateQueries({ queryKey: ['/api/technicians'] });
                queryClient.invalidateQueries({ queryKey: ['/api/slots'] });
                
                setShowRecommendation(false);
                toast({
                  title: "Job Assigned",
                  description: `Job ${selectedJob.jobId} assigned to ${topRec.technician.name}`,
                });
              } catch (error) {
                toast({
                  title: "Error",
                  description: "Failed to assign job",
                  variant: "destructive",
                });
              }
            }
          }
        }}
      />
    </div>
  );
}
