import { useState } from "react";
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
import { Clock, CheckCircle, AlertCircle, User, Wrench, Sparkles } from "lucide-react";
import { mockJobs, mockTechnicians } from "@/lib/mockData";
import type { Job } from "@shared/schema";

export default function JobQueue() {
  const [selectedJobIds, setSelectedJobIds] = useState<Set<string>>(new Set());
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showRecommendation, setShowRecommendation] = useState(false);

  //todo: remove mock functionality
  const readyJobs = mockJobs.filter((j) => j.status === "READY");
  const partsAwaitingJobs = mockJobs.filter((j) => j.status === "PARTS_AWAITING");
  const slotAwaitingJobs = mockJobs.filter((j) => j.status === "SLOT_AWAITING");
  const assignedJobs = mockJobs.filter((j) => j.status === "ASSIGNED" || j.status === "IN_PROGRESS");
  const completedJobs = mockJobs.filter((j) => j.status === "COMPLETED");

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

  const handleBulkApprove = () => {
    console.log('Bulk approving jobs:', Array.from(selectedJobIds));
    setSelectedJobIds(new Set());
  };

  const handleViewRecommendation = (jobId: string) => {
    setSelectedJobId(jobId);
    setShowRecommendation(true);
  };

  //todo: remove mock functionality
  const selectedJob = mockJobs.find((j) => j.jobId === selectedJobId) || null;
  
  //todo: remove mock functionality
  const mockRecommendations = [
    {
      technician: mockTechnicians[0],
      score: 95,
      reasons: [
        "Perfect skill match",
        "Has required certifications",
        "Available during shift",
        "94% on-time rate",
      ],
    },
    {
      technician: mockTechnicians[2],
      score: 92,
      reasons: [
        "Strong skill match",
        "97% on-time rate",
        "Finishes early typically",
      ],
    },
  ];

  //todo: remove mock functionality
  const mockSlotRecommendation = {
    slot: {
      id: "1",
      slotId: "SLOT-H1",
      slotType: "Heavy Maintenance",
      isOccupied: false,
      currentJobId: null,
    },
    reasons: [
      "Matches required slot type",
      "Currently available",
      "Optimal location",
    ],
  };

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
    const someSelected = jobs.some((job) => selectedJobIds.has(job.id));

    return (
      <>
        {showActions && selectedJobIds.size > 0 && (
          <div className="mb-4 flex items-center gap-2">
            <Button onClick={handleBulkApprove} data-testid="button-bulk-approve">
              <Sparkles className="h-4 w-4 mr-2" />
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
        recommendations={mockRecommendations}
        slotRecommendation={mockSlotRecommendation}
        onApprove={() => {
          setShowRecommendation(false);
          console.log('Job assigned');
        }}
      />
    </div>
  );
}
